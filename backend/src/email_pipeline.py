"""One email run for one user: read new emails -> triage -> decide -> act -> log.

    Gmail ─> already processed? ─yes─> skip (no LLM)
                    │no
                    ▼
             Claude triage ─> match application ─> decide (table 4.1)
                                                     │
                     auto: change calendar + log with undo_payload
                     ask / never: log a card for "รอคุณตัดสินใจ", change nothing

Like pipeline.py, the outside world (Gmail, Calendar, Claude) comes in as
parameters, so tests use fakes and can check exactly what happened.
"""

from collections.abc import Callable
from dataclasses import dataclass, field

import anthropic
from sqlalchemy import select
from sqlalchemy.orm import Session

from src import calendar
from src.agent.actions import log_action
from src.agent.decide import REMINDER_MINUTES, Decision, ExistingCalendarEvent, decide
from src.db import Application, CalendarLink, EventRow, ProcessedEmail
from src.email_triage import TriageError, TriageOutput, match_application
from src.models import EmailInsight, RawDocument
from src.sources.gmail import GmailClient, fetch_emails

Triager = Callable[[RawDocument], TriageOutput]


@dataclass
class EmailRunSummary:
    emails_read: int = 0
    emails_skipped: int = 0  # already processed in an earlier run
    llm_calls: int = 0
    auto_actions: int = 0
    asked: int = 0
    new_opportunities: list[RawDocument] = field(default_factory=list)  # for extract.py (step 5)
    errors: list[str] = field(default_factory=list)


def _applications(session: Session, user_id: int) -> dict[int, str]:
    """application id -> event name, for every application this user has."""
    rows = session.execute(
        select(Application.id, EventRow.name).join(EventRow, Application.event_id == EventRow.id)
        .where(Application.user_id == user_id)
    )
    return {app_id: name for app_id, name in rows}


def _calendar_link(session: Session, user_id: int, application_id: int | None) -> CalendarLink | None:
    if application_id is None:
        return None
    return session.scalar(select(CalendarLink).where(
        CalendarLink.user_id == user_id, CalendarLink.application_id == application_id))


def _act(session: Session, user_id: int, decision: Decision, insight: EmailInsight,
         application_id: int | None, link: CalendarLink | None, cal: calendar.CalendarClient) -> dict | None:
    """Do the calendar change for an "auto" decision. Returns the undo payload."""
    name = insight.event_name or "กิจกรรม"
    if decision.action == "calendar_add_draft":
        event_id, payload = calendar.add_draft(cal, name, insight.event_start, insight.event_end,
                                               description=f"Scout ใส่ไว้จากอีเมล: {insight.summary_th or ''}")
        session.add(CalendarLink(user_id=user_id, application_id=application_id,
                                 calendar_event_id=event_id, created_by_scout=True, is_draft=True))
        return payload
    if decision.action == "calendar_move":
        return calendar.move_event(cal, link.calendar_event_id, insight.event_start, insight.event_end)
    if decision.action == "reminder_set":
        return calendar.set_reminder(cal, link.calendar_event_id, REMINDER_MINUTES)
    return None  # ignore / route_to_extract: nothing to change outside


def process_emails(session: Session, user_id: int, gmail: GmailClient,
                   triage: Triager, cal: calendar.CalendarClient) -> EmailRunSummary:
    summary = EmailRunSummary()
    applications = _applications(session, user_id)

    for doc in fetch_emails(gmail):
        summary.emails_read += 1
        seen = session.scalar(select(ProcessedEmail).where(
            ProcessedEmail.user_id == user_id, ProcessedEmail.message_id == doc.source_ref))
        if seen:
            summary.emails_skipped += 1
            continue

        try:
            insight = triage(doc).insight
            summary.llm_calls += 1
        except (anthropic.AuthenticationError, anthropic.PermissionDeniedError, anthropic.BadRequestError) as e:
            # Account problems (bad key, no credit): every other email would fail the
            # same way, so stop now with one clear message instead of 20 errors.
            summary.errors.append(f"Claude API: {e}")
            log_action(session, [user_id], "error", "เรียก Claude ไม่ได้ (เช็ค API key / เครดิต)",
                       reason=str(e), source_ref=doc.source_ref)
            break
        except (TriageError, anthropic.APIError) as e:
            summary.errors.append(str(e))
            log_action(session, [user_id], "error", "อ่านอีเมลไม่สำเร็จ", reason=str(e), source_ref=doc.source_ref)
            continue  # not marked as processed, so the next run tries again

        application_id = match_application(insight, applications)
        link = _calendar_link(session, user_id, application_id)
        existing = ExistingCalendarEvent(link.calendar_event_id, link.created_by_scout, link.is_draft) if link else None
        decision = decide(insight, application_id, existing)

        # Remember we read it (only the insight, never the email text).
        session.add(ProcessedEmail(user_id=user_id, message_id=doc.source_ref, category=insight.category,
                                   insight=insight.model_dump(mode="json"), application_id=application_id))

        if decision.action == "ignore":
            continue  # nothing worth showing on the timeline
        if decision.action == "route_to_extract":
            summary.new_opportunities.append(doc)
            log_action(session, [user_id], "route_to_extract", f"เจอกิจกรรมใหม่ในอีเมล “{doc.title or ''}”",
                       reason=decision.reason, source_ref=doc.source_ref)
            continue

        if decision.autonomy == "auto":
            try:
                payload = _act(session, user_id, decision, insight, application_id, link, cal)
            except LookupError as e:
                # The calendar event is gone (user deleted it?). Don't recreate it silently: ask.
                summary.asked += 1
                log_action(session, [user_id], "ask_user", "หานัดในปฏิทินไม่เจอ", reason=str(e),
                           source_ref=doc.source_ref, autonomy="asked")
                continue
            summary.auto_actions += 1
            log_action(session, [user_id], decision.action, insight.summary_th or decision.reason,
                       reason=decision.reason, source_ref=doc.source_ref, autonomy="auto", undo_payload=payload)
        else:
            summary.asked += 1
            log_action(session, [user_id], decision.action, insight.summary_th or decision.reason,
                       reason=decision.reason, source_ref=doc.source_ref, autonomy="asked")

    return summary
