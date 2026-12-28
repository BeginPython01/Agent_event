"""Scout's morning summary: only what is coming up soon, said like a caring mom.

Why plain code and not Claude:
- it runs every morning for every user, so it should cost nothing
- dates must be exactly right; code can't "hallucinate" a deadline
- the same text will go to LINE later, so it must be short and predictable

Rules: only things in the next HORIZON_DAYS days, at most MAX_ITEMS lines, in the order a mom would say them:
urgent things first, then what the student saved, then new events that close soon.
"""

from dataclasses import dataclass, field
from datetime import date

HORIZON_DAYS = 7
URGENT_DAYS = 3
MAX_ITEMS = 6

LANE_TH = {"interested": "สนใจ", "drafting": "กำลังร่าง", "applied": "สมัครแล้ว",
           "awaiting_result": "รอประกาศผล", "done": "จบแล้ว"}


@dataclass
class BriefingItem:
    kind: str          # "deadline" | "event" | "decision" | "new_event"
    text: str
    days_left: int | None = None
    event_id: int | None = None
    urgent: bool = False


@dataclass
class Briefing:
    day: date
    headline: str
    items: list[BriefingItem] = field(default_factory=list)
    lane_counts: dict[str, int] = field(default_factory=dict)  # "where things are at"


def when_th(days: int) -> str:
    if days <= 0:
        return "วันนี้"
    if days == 1:
        return "พรุ่งนี้"
    return f"อีก {days} วัน"


def build_briefing(calendar: list, events: list, applications: list, pending_decisions: int,
                   today: date | None = None) -> Briefing:
    """calendar: CalendarItemOut for the next days (board only); events: EventOut the user can join;
    applications: ApplicationOut (the board)."""
    today = today or date.today()
    items: list[BriefingItem] = []

    # 1) Deadlines of things on the board that aren't sent yet. The most important nagging.
    for c in calendar:
        days = (c.date - today).days
        if not 0 <= days <= HORIZON_DAYS:
            continue
        if c.kind == "deadline" and c.lane in ("interested", "drafting"):
            nudge = "ยังไม่ได้สมัครเลยนะ" if c.lane == "interested" else "ร่างไว้แล้ว อย่าลืมกดส่งนะ"
            items.append(BriefingItem("deadline", f"ปิดรับ{when_th(days)}: {c.name} ({nudge})",
                                      days, c.event_id, urgent=days <= URGENT_DAYS))
        elif c.kind == "event" and c.lane in ("applied", "awaiting_result", "interested", "drafting"):
            items.append(BriefingItem("event", f"{when_th(days)}มีงาน: {c.name} เตรียมตัวไว้นะ",
                                      days, c.event_id, urgent=days <= 1))

    # 2) Things only the student can decide.
    if pending_decisions:
        items.append(BriefingItem("decision", f"Scout รอคำตอบจากคุณ {pending_decisions} เรื่อง เข้าไปดูหน่อยนะ",
                                  urgent=True))

    # 3) New events they can join that close soon and aren't on the board yet.
    for e in events:
        deadline = e.event.registration_deadline
        if e.lane or deadline is None or e.eligibility.status == "not_eligible":
            continue
        days = (deadline - today).days
        if 0 <= days <= HORIZON_DAYS:
            maybe = " (ยังไม่แน่ใจว่าสมัครได้ เช็กกับผู้จัดก่อนนะ)" if e.eligibility.status == "unsure" else ""
            items.append(BriefingItem("new_event", f"งานใหม่ ปิดรับ{when_th(days)}: {e.event.name}{maybe}",
                                      days, e.id))

    # Urgent first, then saved events, then new ones. Inside each group: fewest days left first.
    # (False sorts before True, so "not urgent" and "is new" both push an item down.)
    items.sort(key=lambda i: (not i.urgent, i.kind == "new_event", i.days_left if i.days_left is not None else -1))
    items = items[:MAX_ITEMS]

    lane_counts: dict[str, int] = {}
    for a in applications:
        if a.lane != "done":
            lane_counts[LANE_TH[a.lane]] = lane_counts.get(LANE_TH[a.lane], 0) + 1

    urgent = sum(i.urgent for i in items)
    if not items:
        headline = "อรุณสวัสดิ์ สัปดาห์นี้ไม่มีอะไรด่วน พักได้เลย เดี๋ยว Scout คอยดูให้"
    elif urgent:
        headline = f"อรุณสวัสดิ์ วันนี้มี {urgent} เรื่องด่วน ดูก่อนเลยนะ"
    else:
        headline = f"อรุณสวัสดิ์ สัปดาห์นี้มี {len(items)} เรื่องที่ใกล้เข้ามา"
    return Briefing(day=today, headline=headline, items=items, lane_counts=lane_counts)


def briefing_text(b: Briefing) -> str:
    """Plain-text version (for LINE later): headline, one line per item, then where things stand."""
    lines = [b.headline]
    lines += [("⏰ " if i.urgent else "• ") + i.text for i in b.items]
    if b.lane_counts:
        lines.append("ตอนนี้: " + " · ".join(f"{lane} {n}" for lane, n in b.lane_counts.items()))
    lines.append("(Scout เป็น AI สรุปจากข้อมูลที่มี เช็กกับผู้จัดก่อนตัดสินใจนะ)")
    return "\n".join(lines)
