"""Tests for src/calendar.py and undo_action, with a fake Google Calendar."""

from datetime import date

import pytest

from src import calendar
from src.agent.actions import UndoError, log_action, undo_action
from src.db import AgentAction, CalendarLink, User, make_session_factory
from tests.fakes import FakeCalendarClient

DEC_10, DEC_12 = date(2026, 12, 10), date(2026, 12, 12)


def test_add_draft_has_prefix_and_undo_deletes_it():
    cal = FakeCalendarClient()
    event_id, payload = calendar.add_draft(cal, "AI Workshop", DEC_10, None, "from email")

    assert cal.events[event_id]["summary"] == "[ร่าง] AI Workshop"
    assert cal.events[event_id]["end"] == DEC_10  # one-day event when end is unknown
    calendar.undo(cal, payload)
    assert event_id not in cal.events


def test_move_then_undo_puts_old_dates_back():
    cal = FakeCalendarClient()
    event_id, _ = calendar.add_draft(cal, "AI Workshop", DEC_10, DEC_10, "")

    payload = calendar.move_event(cal, event_id, DEC_12, None)
    assert cal.events[event_id]["start"] == DEC_12
    calendar.undo(cal, payload)
    assert cal.events[event_id]["start"] == DEC_10


def test_set_reminder_then_undo():
    cal = FakeCalendarClient()
    event_id, _ = calendar.add_draft(cal, "AI Workshop", DEC_10, None, "")

    payload = calendar.set_reminder(cal, event_id, 24 * 60)
    assert cal.events[event_id]["reminder_minutes"] == 1440
    calendar.undo(cal, payload)
    assert cal.events[event_id]["reminder_minutes"] is None


def test_move_missing_event_raises():
    with pytest.raises(LookupError):
        calendar.move_event(FakeCalendarClient(), "nope", DEC_12, None)


# --- undo_action: the database side ----------------------------------------
@pytest.fixture
def db(tmp_path):
    Session = make_session_factory(f"sqlite:///{tmp_path / 'test.db'}")
    with Session() as session:
        session.add_all([User(id=1), User(id=2)])
        session.commit()
        yield session


def add_draft_action(db, cal) -> AgentAction:
    event_id, payload = calendar.add_draft(cal, "AI Workshop", DEC_10, None, "")
    db.add(CalendarLink(user_id=1, calendar_event_id=event_id))
    log_action(db, [1], kind="calendar_add_draft", summary="ใส่นัดร่าง AI Workshop", undo_payload=payload)
    db.commit()
    return db.query(AgentAction).one()


def test_undo_action_reverses_marks_and_logs(db):
    cal = FakeCalendarClient()
    action = add_draft_action(db, cal)

    undo_action(db, user_id=1, action_id=action.id, client=cal)
    db.commit()

    assert cal.events == {}
    assert action.autonomy == "undone"
    assert db.query(CalendarLink).count() == 0
    assert [a.kind for a in db.query(AgentAction).order_by(AgentAction.id)] == ["calendar_add_draft", "undo"]


def test_cannot_undo_twice_or_someone_elses_action(db):
    cal = FakeCalendarClient()
    action = add_draft_action(db, cal)

    with pytest.raises(UndoError):
        undo_action(db, user_id=2, action_id=action.id, client=cal)  # not your action
    undo_action(db, user_id=1, action_id=action.id, client=cal)
    with pytest.raises(UndoError):
        undo_action(db, user_id=1, action_id=action.id, client=cal)  # already undone
