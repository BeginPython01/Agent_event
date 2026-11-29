"""Fake Google Calendar shared by tests: a dict in memory, no Google account."""

from datetime import date


class FakeCalendarClient:
    def __init__(self):
        self.events: dict[str, dict] = {}
        self._next_id = 1

    def create_event(self, summary: str, start: date, end: date, description: str) -> str:
        event_id = f"cal-{self._next_id}"
        self._next_id += 1
        self.events[event_id] = {"summary": summary, "start": start, "end": end,
                                 "description": description, "reminder_minutes": None}
        return event_id

    def get_event(self, event_id: str) -> dict | None:
        return self.events.get(event_id)

    def update_event(self, event_id: str, **fields) -> None:
        self.events[event_id].update(fields)

    def delete_event(self, event_id: str) -> None:
        del self.events[event_id]
