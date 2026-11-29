"""Tests for src/dedupe.py."""

from datetime import date

from src.dedupe import find_duplicate, is_same_event
from src.models import Eligibility, Event, FieldConfidence


def ev(name, start=date(2026, 12, 10), deadline=None) -> Event:
    return Event(name=name, category="workshop", event_start=start, registration_deadline=deadline,
                 eligibility=Eligibility(),
                 confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=1))


def test_same_name_same_day_is_duplicate():
    assert is_same_event(ev("Workshop Git เบื้องต้น"), ev("workshop git เบื้องต้น!"))


def test_short_name_inside_long_name_is_duplicate():
    assert is_same_event(ev("AI Workshop"), ev("AI Workshop for Beginners 2026"))


def test_different_day_is_not_duplicate():
    assert not is_same_event(ev("Workshop Git"), ev("Workshop Git", start=date(2026, 12, 17)))


def test_different_names_are_not_duplicates():
    assert not is_same_event(ev("Robotics Camp"), ev("AI Workshop"))


def test_missing_start_needs_same_deadline():
    d = date(2026, 12, 1)
    assert is_same_event(ev("AI Workshop", start=None, deadline=d), ev("AI Workshop", deadline=d))
    assert not is_same_event(ev("AI Workshop", start=None), ev("AI Workshop", deadline=d))


def test_find_duplicate_returns_id():
    existing = {5: ev("Robotics Camp"), 9: ev("AI Workshop")}
    assert find_duplicate(ev("AI Workshop"), existing) == 9
    assert find_duplicate(ev("Hackathon"), existing) is None
