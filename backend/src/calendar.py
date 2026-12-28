"""Google Calendar actions Scout may take, each one undo-able.

Why every function returns an "undo payload":
the brief says everything Scout does by itself must be reversible. The easiest
way is to write down, at the moment we change something, exactly how to put it
back. That dict is saved in AgentAction.undo_payload, and undo() replays it.

Like gmail.py, we talk to a CalendarClient object, so tests use a fake one and
the real Google client is plugged in at the end of Phase 3.
"""

from datetime import date
from typing import Protocol

DRAFT_PREFIX = "[ร่าง] "  # brief 4.1: events Scout adds by itself are drafts until the user confirms


class CalendarClient(Protocol):
    """All-day events only for now, because Event dates have no time of day."""

    def create_event(self, summary: str, start: date, end: date, description: str) -> str: ...

    def get_event(self, event_id: str) -> dict | None: ...  # keys: summary, start, end, reminder_minutes

    def update_event(self, event_id: str, **fields) -> None: ...

    def delete_event(self, event_id: str) -> None: ...


def add_draft(client: CalendarClient, name: str, start: date, end: date | None, description: str) -> tuple[str, dict]:
    """Add a draft event. Undo = delete it."""
    event_id = client.create_event(DRAFT_PREFIX + name, start, end or start, description)
    return event_id, {"op": "delete", "event_id": event_id}


def move_event(client: CalendarClient, event_id: str, new_start: date, new_end: date | None) -> dict:
    """Move an event to new dates. Undo = move it back to the old dates."""
    old = client.get_event(event_id)
    if old is None:
        raise LookupError(f"Calendar event {event_id} not found (maybe the user deleted it)")
    # Write the undo payload BEFORE changing anything, so it always holds the old values.
    payload = {"op": "update", "event_id": event_id,
               "fields": {"start": old["start"].isoformat(), "end": old["end"].isoformat()}}
    client.update_event(event_id, start=new_start, end=new_end or new_start)
    return payload


def set_reminder(client: CalendarClient, event_id: str, minutes_before: int) -> dict:
    """Set the popup reminder. Undo = put the old reminder back."""
    old = client.get_event(event_id)
    if old is None:
        raise LookupError(f"Calendar event {event_id} not found (maybe the user deleted it)")
    payload = {"op": "update", "event_id": event_id, "fields": {"reminder_minutes": old.get("reminder_minutes")}}
    client.update_event(event_id, reminder_minutes=minutes_before)
    return payload


def undo(client: CalendarClient, payload: dict) -> None:
    """Reverse one action using the payload saved when it was done."""
    if payload["op"] == "delete":
        client.delete_event(payload["event_id"])
    elif payload["op"] == "update":
        fields = dict(payload["fields"])
        # Dates were saved as text (JSON can't hold date objects), so turn them back.
        for key in ("start", "end"):
            if key in fields:
                fields[key] = date.fromisoformat(fields[key])
        client.update_event(payload["event_id"], **fields)
    else:
        raise ValueError(f"Unknown undo op: {payload['op']}")
