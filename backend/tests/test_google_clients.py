"""Tests for the date conversion in src/google_clients.py (no Google account needed).

The exclusive end date is the classic off-by-one bug, so it gets its own tests.
"""

from datetime import date

from src.google_clients import from_google_event, to_google_body


def test_one_day_event_uses_exclusive_end():
    body = to_google_body("[ร่าง] AI Workshop", date(2026, 12, 10), date(2026, 12, 10), "x")
    assert body["start"] == {"date": "2026-12-10"}
    assert body["end"] == {"date": "2026-12-11"}


def test_round_trip_keeps_our_inclusive_dates():
    body = to_google_body("x", date(2026, 12, 10), date(2026, 12, 12), "", reminder_minutes=1440, set_reminder=True)
    back = from_google_event(body)
    assert (back["start"], back["end"], back["reminder_minutes"]) == (date(2026, 12, 10), date(2026, 12, 12), 1440)


def test_reminder_none_means_calendar_default():
    assert to_google_body(reminder_minutes=None, set_reminder=True)["reminders"] == {"useDefault": True}
    assert "reminders" not in to_google_body(start=date(2026, 12, 10))  # untouched when not asked
