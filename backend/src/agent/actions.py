"""Scout's action log (the timeline the user sees).

Every time Scout does something, it writes one AgentAction row here: what it
did, why, and where the information came from. This is what makes the agent
explainable, and later (Phase 3) it's also what makes "undo" possible.
"""

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from src import calendar
from src.db import AgentAction, CalendarLink, ProcessedEmail
from src.models import EmailInsight


def log_action(
    session: Session,
    user_ids: list[int],
    kind: str,
    summary: str,
    reason: str | None = None,
    source_ref: str | None = None,
    autonomy: str = "auto",
    undo_payload: dict | None = None,
) -> None:
    """Write the same action to the timeline of every user it concerns.

    One page can be watched by many users, so one fetch can be news for all of
    them. Each user gets their own row so they can each see (and later undo)
    it on their own timeline.
    """
    for user_id in user_ids:
        session.add(AgentAction(
            user_id=user_id,
            kind=kind,
            summary=summary,
            reason=reason,
            source_ref=source_ref,
            autonomy=autonomy,
            undo_payload=undo_payload,
        ))


class UndoError(Exception):
    """Raised when an action can't be undone (already undone, nothing to undo...)."""


def undo_action(session: Session, user_id: int, action_id: int, client: calendar.CalendarClient) -> AgentAction:
    """Reverse one thing Scout did, then mark it "undone" on the timeline.

    user_id is checked so one user can never undo another user's action.
    """
    action = session.get(AgentAction, action_id)
    if action is None or action.user_id != user_id:
        raise UndoError("ไม่พบ action นี้")
    if action.autonomy == "undone":
        raise UndoError("action นี้ถูกย้อนกลับไปแล้ว")
    if not action.undo_payload:
        raise UndoError("action นี้ย้อนกลับไม่ได้ (ไม่ได้แก้อะไรภายนอก)")

    calendar.undo(client, action.undo_payload)

    # Undoing "add draft" deletes the event, so forget our link to it too.
    if action.undo_payload["op"] == "delete":
        session.execute(delete(CalendarLink).where(
            CalendarLink.user_id == user_id,
            CalendarLink.calendar_event_id == action.undo_payload["event_id"],
        ))
    action.autonomy = "undone"
    log_action(session, [user_id], kind="undo", summary=f"ย้อนกลับ: {action.summary}", source_ref=action.source_ref)
    return action


def move_after_yes(session: Session, card: AgentAction, client: calendar.CalendarClient) -> None:
    """The user said yes to an "ask_move" card: move the event now, and remember how to undo it.

    The new date isn't stored on the card. It's already in what Scout read from the email
    (ProcessedEmail), so there is only one copy of it and no new database column is needed.
    """
    email = session.scalar(select(ProcessedEmail).where(
        ProcessedEmail.user_id == card.user_id, ProcessedEmail.message_id == card.source_ref))
    link = None
    if email is not None and email.application_id is not None:
        link = session.scalar(select(CalendarLink).where(
            CalendarLink.user_id == card.user_id, CalendarLink.application_id == email.application_id,
            CalendarLink.created_by_scout))  # never an event the user made, even after a yes
    if link is None:
        raise LookupError("no calendar event for this email")
    insight = EmailInsight.model_validate(email.insight)
    card.undo_payload = calendar.move_event(client, link.calendar_event_id, insight.event_start, insight.event_end)
