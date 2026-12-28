"""End-to-end Phase 3 flow with fakes: the "done when" from the brief.

confirmation email -> draft in calendar; reschedule email -> event moves by
itself; and both can be undone.
"""

from datetime import date
from types import SimpleNamespace

import pytest

from src.agent.actions import undo_action
from src.db import AgentAction, Application, CalendarLink, EventRow, ProcessedEmail, SourceDocument, User, make_session_factory
from src.email_pipeline import process_emails
from src.email_triage import TriageError, TriageOutput
from src.models import EmailInsight, RawDocument, ScheduleChange
from tests.fakes import FakeCalendarClient
from tests.test_gmail import FakeGmailClient, make_message

DEC_10, DEC_12 = date(2026, 12, 10), date(2026, 12, 12)

# What the fake Claude "reads" from each email id.
INSIGHTS = {
    "confirm": EmailInsight(category="registration_confirmed", event_name="AI Workshop",
                            event_start=DEC_10, summary_th="สมัคร AI Workshop สำเร็จ", confidence=0.95),
    "moved": EmailInsight(category="schedule_changed", event_name="AI Workshop", event_start=DEC_12,
                          changes=[ScheduleChange(field="event_start", old_value="10 ธ.ค.", new_value="12 ธ.ค.")],
                          summary_th="AI Workshop เลื่อนเป็น 12 ธ.ค.", confidence=0.9),
    "vague": EmailInsight(category="schedule_changed", event_name="AI Workshop", event_start=None, confidence=0.9),
    "spam": EmailInsight(category="unrelated", confidence=0.99),
}


def fake_triage(doc: RawDocument) -> TriageOutput:
    insight = INSIGHTS[doc.source_ref].model_copy(update={"message_id": doc.source_ref})
    return TriageOutput(insight, 100, 10)


@pytest.fixture
def db(tmp_path):
    Session = make_session_factory(f"sqlite:///{tmp_path / 'test.db'}")
    with Session() as session:
        # Add parents before children, flushing each, so foreign keys are satisfied.
        for row in [
            User(id=1),
            SourceDocument(id=1, source_ref="https://mfu.ac.th/x", found_via="https://mfu.ac.th", content_hash="h"),
            EventRow(id=1, document_id=1, name="AI Workshop for Beginners", category="workshop", data={}),
            Application(id=1, user_id=1, event_id=1, lane="applied"),
        ]:
            session.add(row)
            session.flush()
        session.commit()
        yield session


def gmail(*ids: str) -> FakeGmailClient:
    return FakeGmailClient([make_message(i, f"subject {i}", plain=f"text {i}") for i in ids])


def test_confirmation_then_reschedule_then_undo(db):
    cal = FakeCalendarClient()

    s1 = process_emails(db, 1, gmail("confirm"), fake_triage, cal)
    db.commit()
    assert s1.auto_actions == 1
    (event,) = cal.events.values()
    assert event["summary"] == "[ร่าง] AI Workshop" and event["start"] == DEC_10

    s2 = process_emails(db, 1, gmail("confirm", "moved"), fake_triage, cal)
    db.commit()
    assert s2.emails_skipped == 1  # "confirm" already done -> no second LLM call
    assert s2.llm_calls == 1
    assert event["start"] == DEC_12  # moved by itself

    move = db.query(AgentAction).filter_by(kind="calendar_move").one()
    assert move.autonomy == "auto" and move.undo_payload
    undo_action(db, 1, move.id, cal)
    assert event["start"] == DEC_10  # back where it was


def test_confirmed_event_is_not_moved_without_asking(db):
    cal = FakeCalendarClient()
    process_emails(db, 1, gmail("confirm"), fake_triage, cal)
    db.query(CalendarLink).one().is_draft = False  # the student pressed "confirm"
    db.commit()

    summary = process_emails(db, 1, gmail("confirm", "moved"), fake_triage, cal)
    db.commit()

    (event,) = cal.events.values()
    assert event["start"] == DEC_10  # still the date the student confirmed
    assert (summary.auto_actions, summary.asked) == (0, 1)
    card = db.query(AgentAction).filter_by(kind="ask_move").one()
    assert card.autonomy == "asked" and card.undo_payload is None  # nothing done yet, so nothing to undo


def test_vague_email_asks_and_changes_nothing(db):
    cal = FakeCalendarClient()
    process_emails(db, 1, gmail("confirm"), fake_triage, cal)
    before = dict(next(iter(cal.events.values())))

    s = process_emails(db, 1, gmail("vague"), fake_triage, cal)
    db.commit()

    assert s.asked == 1
    assert next(iter(cal.events.values())) == before
    assert db.query(AgentAction).filter_by(kind="ask_user").one().autonomy == "asked"


def test_unrelated_is_remembered_but_not_on_timeline(db):
    process_emails(db, 1, gmail("spam"), fake_triage, FakeCalendarClient())
    db.commit()
    assert db.query(ProcessedEmail).count() == 1
    assert db.query(AgentAction).count() == 0


def test_raw_email_text_is_never_stored(db):
    process_emails(db, 1, gmail("confirm"), fake_triage, FakeCalendarClient())
    db.commit()
    stored = str(db.query(ProcessedEmail).one().insight)
    assert "text confirm" not in stored  # the email body


def test_triage_error_is_logged_and_retried_next_run(db):
    def broken(doc):
        raise TriageError("cut off")

    s = process_emails(db, 1, gmail("confirm"), broken, FakeCalendarClient())
    db.commit()
    assert s.errors == ["cut off"]
    assert db.query(ProcessedEmail).count() == 0


def test_account_error_stops_the_run_with_one_error(db):
    import anthropic
    import httpx

    calls = []

    def no_credit(doc):
        calls.append(doc.source_ref)
        response = httpx.Response(400, request=httpx.Request("POST", "https://api.anthropic.com/v1/messages"))
        raise anthropic.BadRequestError("credit balance is too low", response=response, body=None)

    s = process_emails(db, 1, gmail("confirm", "moved"), no_credit, FakeCalendarClient())
    db.commit()
    assert calls == ["confirm"]  # stopped after the first email
    assert len(s.errors) == 1 and "Claude API" in s.errors[0]
    assert db.query(ProcessedEmail).count() == 0  # nothing marked done -> retried next run
