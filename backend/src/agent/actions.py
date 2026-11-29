"""Scout's action log (the timeline the user sees).

Every time Scout does something, it writes one AgentAction row here: what it
did, why, and where the information came from. This is what makes the agent
explainable, and later (Phase 3) it's also what makes "undo" possible.
"""

from sqlalchemy import delete
from sqlalchemy.orm import Session

from src import calendar
from src.db import AgentAction, CalendarLink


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
