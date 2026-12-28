"""Scout's decision rules for one email: the autonomy table (brief 4.1) as code.

Plain code, no LLM, on purpose:
- the LLM already did the fuzzy part (reading the email -> EmailInsight)
- WHAT Scout is allowed to do must be predictable and testable, so a strange
  email (or a prompt injection) can never talk Scout into a new kind of action

Autonomy levels (brief 4.1):
- "auto":  Scout does it now, tells the user after, and it can be undone
- "ask":   Scout puts a card in "รอคุณตัดสินใจ" and does nothing yet
- "never": Scout refuses (e.g. editing an event the user made)
"""

from dataclasses import dataclass
from typing import Literal

from src.models import EmailInsight

MIN_CONFIDENCE = 0.7  # below this Scout asks instead of acting
REMINDER_MINUTES = 24 * 60  # remind one day before

ActionKind = Literal[
    "calendar_add_draft",
    "calendar_move",
    "reminder_set",
    "route_to_extract",  # a new event in an email -> extract.py, like a web page
    "ask_user",
    "ask_move",  # like ask_user, but a "yes" makes Scout move the event
    "ignore",
]


@dataclass
class ExistingCalendarEvent:
    """What we know about the calendar event already linked to this application."""

    event_id: str
    created_by_scout: bool
    is_draft: bool  # False = the student confirmed it, so it's a real plan now


@dataclass
class Decision:
    action: ActionKind
    autonomy: Literal["auto", "ask", "never"]
    reason: str  # Thai, shown on the timeline / decision card


def decide(
    insight: EmailInsight,
    application_id: int | None,
    calendar_event: ExistingCalendarEvent | None,
) -> Decision:
    """Pick what to do with one email. Read top to bottom: first rule that fits wins."""
    category = insight.category

    # 1. Not sure what the email says -> ask. Never act on a guess.
    if insight.confidence < MIN_CONFIDENCE:
        return Decision("ask_user", "ask", "AI ไม่มั่นใจว่าอ่านอีเมลนี้ถูก ลองเปิดดูต้นฉบับ")

    # 2. Categories that don't need a matching application.
    if category == "unrelated":
        return Decision("ignore", "auto", "อีเมลนี้ไม่เกี่ยวกับกิจกรรมที่สมัครไว้")
    if category == "new_opportunity":
        # Only READING it is automatic. Putting it in the calendar is still "ask" (4.1).
        return Decision("route_to_extract", "auto", "อีเมลประกาศกิจกรรมใหม่ ส่งไปแกะข้อมูลเหมือนหน้าเว็บ")

    # 3. Everything else is about something the user applied to. Which one?
    if application_id is None:
        return Decision("ask_user", "ask", "ไม่แน่ใจว่าอีเมลนี้เกี่ยวกับงานไหนที่สมัครไว้")

    if category == "result_announced":
        # Scout tells the user; it doesn't change their application status by itself.
        return Decision("ask_user", "ask", "มีประกาศผลแล้ว ลองเปิดดูและอัปเดตสถานะงาน")

    if category == "registration_confirmed":
        if calendar_event is not None:
            return Decision("ignore", "auto", "มีนัดของงานนี้ในปฏิทินอยู่แล้ว")
        if insight.event_start is None:
            return Decision("ask_user", "ask", "สมัครสำเร็จแล้ว แต่อีเมลไม่บอกวันจัดงาน")
        return Decision("calendar_add_draft", "auto", "อีเมลยืนยันการสมัคร จึงใส่นัดเป็น [ร่าง] ไว้ให้")

    if category == "schedule_changed":
        if insight.event_start is None:
            return Decision("ask_user", "ask", "ผู้จัดแจ้งเปลี่ยนแปลง แต่ไม่บอกวันใหม่ที่ชัดเจน")
        if calendar_event is None:
            return Decision("calendar_add_draft", "auto", "ผู้จัดแจ้งวันใหม่ จึงใส่นัดเป็น [ร่าง] ตามวันใหม่")
        if not calendar_event.created_by_scout:
            # Hard "never" in 4.1: Scout doesn't touch events the user made.
            return Decision("ask_user", "never", "ผู้จัดเลื่อนวัน แต่นัดนี้คุณสร้างเอง Scout จะไม่แก้ให้ กรุณาย้ายเอง")
        if not calendar_event.is_draft:
            # A draft is Scout's own note. A confirmed event is the student's plan, so they decide.
            return Decision("ask_move", "ask",
                            f"คุณยืนยันนัดนี้แล้ว Scout เลยไม่ย้ายเอง กดตกลงเพื่อย้ายไปวันที่ {insight.event_start:%d/%m/%Y}")
        return Decision("calendar_move", "auto", "ผู้จัดแจ้งเลื่อนวัน จึงย้ายนัดให้ตามวันใหม่")

    if category == "organizer_reminder":
        if calendar_event is None:
            return Decision("ask_user", "ask", "ผู้จัดส่งเตือนมา แต่ยังไม่มีนัดในปฏิทิน จะให้ใส่ไหม")
        if not calendar_event.created_by_scout:
            return Decision("ask_user", "never", "ผู้จัดส่งเตือนมา แต่นัดนี้คุณสร้างเอง Scout จะไม่แก้ให้")
        return Decision("reminder_set", "auto", "ผู้จัดส่งเตือนมา จึงตั้งเตือนล่วงหน้า 1 วัน")

    # Unknown category: safest is to ask.
    return Decision("ask_user", "ask", "ไม่รู้จะจัดการอีเมลแบบนี้ยังไง")
