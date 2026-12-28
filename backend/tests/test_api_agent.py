"""Tests for the Phase 4 endpoints the web app needs: decisions, undo, calendar, report."""

from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from src import calendar
from src.agent.actions import log_action
from src.api.app import create_app
from src.db import Application, CalendarLink, EventRow, ProcessedEmail, SourceDocument, WatchedUrl
from src.models import Eligibility, EmailInsight, Event, FieldConfidence, RawDocument
from src.extract import ExtractOutput
from src.pipeline import save_email_events
from tests.fakes import FakeCalendarClient

SOON = date.today() + timedelta(days=5)


@pytest.fixture
def api(tmp_path):
    cal = FakeCalendarClient()
    app = create_app(f"sqlite:///{tmp_path / 'api.db'}", calendar_factory=lambda: cal)
    client = TestClient(app)
    user_id = client.post("/users").json()["id"]
    return client, app.state.session_factory, cal, {"X-User-Id": str(user_id)}, user_id


def ev(name: str) -> Event:
    return Event(name=name, category="workshop", event_start=SOON, registration_deadline=SOON - timedelta(days=2),
                 eligibility=Eligibility(),
                 confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=0.9))


def test_decision_card_approve_moves_it_off_the_list(api):
    client, Session, _, me, uid = api
    with Session() as db:
        log_action(db, [uid], "ask_user", "ไม่แน่ใจว่าอีเมลนี้เกี่ยวกับงานไหน", autonomy="asked")
        db.commit()

    cards = client.get("/me/decisions", headers=me).json()
    assert len(cards) == 1
    r = client.post(f"/me/decisions/{cards[0]['id']}", json={"choice": "approve"}, headers=me)
    assert r.status_code == 200 and r.json()["autonomy"] == "approved"
    assert client.get("/me/decisions", headers=me).json() == []
    assert client.post(f"/me/decisions/{cards[0]['id']}", json={"choice": "reject"}, headers=me).status_code == 404


LATER = SOON + timedelta(days=3)


def add_move_card(api) -> str:
    """A confirmed calendar event on SOON, plus Scout's card asking to move it to LATER. Returns the event id."""
    _, Session, cal, _, uid = api
    event_id = cal.create_event("AI Workshop", SOON, SOON, "")
    insight = EmailInsight(category="schedule_changed", event_name="AI Workshop", event_start=LATER, confidence=0.9)
    with Session() as db:
        # Parents first, so the foreign keys are satisfied.
        for row in [SourceDocument(id=1, source_ref="https://x", found_via="https://x", content_hash="h"),
                    EventRow(id=1, document_id=1, name="AI Workshop", category="workshop", data={}),
                    Application(id=1, user_id=uid, event_id=1, lane="applied"),
                    CalendarLink(user_id=uid, application_id=1, calendar_event_id=event_id, is_draft=False),
                    ProcessedEmail(user_id=uid, message_id="mail-1", category="schedule_changed",
                                   insight=insight.model_dump(mode="json"), application_id=1)]:
            db.add(row)
            db.flush()
        log_action(db, [uid], "ask_move", "AI Workshop เลื่อนวัน", source_ref="mail-1", autonomy="asked")
        db.commit()
    return event_id


def test_yes_on_a_move_card_moves_the_event_and_can_be_undone(api):
    client, _, cal, me, _ = api
    event_id = add_move_card(api)
    (card,) = client.get("/me/decisions", headers=me).json()

    r = client.post(f"/me/decisions/{card['id']}", json={"choice": "approve"}, headers=me)
    assert r.status_code == 200 and r.json()["undoable"] is True
    assert cal.events[event_id]["start"] == LATER

    client.post(f"/me/actions/{card['id']}/undo", headers=me)
    assert cal.events[event_id]["start"] == SOON


def test_no_on_a_move_card_leaves_the_event_alone(api):
    client, _, cal, me, _ = api
    event_id = add_move_card(api)
    (card,) = client.get("/me/decisions", headers=me).json()

    r = client.post(f"/me/decisions/{card['id']}", json={"choice": "reject"}, headers=me)
    assert r.status_code == 200 and r.json()["undoable"] is False
    assert cal.events[event_id]["start"] == SOON


def test_move_card_stays_open_when_the_event_is_gone(api):
    client, _, cal, me, _ = api
    cal.delete_event(add_move_card(api))
    (card,) = client.get("/me/decisions", headers=me).json()

    assert client.post(f"/me/decisions/{card['id']}", json={"choice": "approve"}, headers=me).status_code == 404
    assert len(client.get("/me/decisions", headers=me).json()) == 1  # not marked "approved": nothing was moved


def test_undo_endpoint_reverses_calendar_change(api):
    client, Session, cal, me, uid = api
    event_id, payload = calendar.add_draft(cal, "AI Workshop", SOON, None, "")
    with Session() as db:
        db.add(CalendarLink(user_id=uid, calendar_event_id=event_id))
        log_action(db, [uid], "calendar_add_draft", "ใส่นัดร่าง", undo_payload=payload)
        db.commit()

    action = client.get("/me/actions", headers=me).json()[0]
    assert action["undoable"] is True
    r = client.post(f"/me/actions/{action['id']}/undo", headers=me)
    assert r.status_code == 200 and r.json()["undoable"] is False
    assert cal.events == {}
    assert client.post(f"/me/actions/{action['id']}/undo", headers=me).status_code == 409


def test_confirm_draft_removes_prefix(api):
    client, Session, cal, me, uid = api
    event_id, _ = calendar.add_draft(cal, "AI Workshop", SOON, None, "")
    with Session() as db:
        link = CalendarLink(user_id=uid, calendar_event_id=event_id)
        db.add(link)
        db.commit()
        link_id = link.id

    assert client.post(f"/me/calendar/{link_id}/confirm", headers=me).status_code == 204
    assert cal.events[event_id]["summary"] == "AI Workshop"


def test_calendar_lists_event_days_and_deadlines_of_board_items(api):
    client, Session, _, me, uid = api
    with Session() as db:
        doc = SourceDocument(source_ref="https://u.example/1", found_via="https://u.example", content_hash="h")
        db.add(doc)
        db.flush()
        row = EventRow(document_id=doc.id, name="AI Workshop", category="workshop", data=ev("AI Workshop").model_dump(mode="json"))
        db.add(row)
        db.flush()
        db.add(Application(user_id=uid, event_id=row.id, lane="applied"))
        db.commit()

    items = client.get("/me/calendar", headers=me).json()
    assert [i["kind"] for i in items] == ["deadline", "event"]


def test_events_from_my_emails_show_in_my_feed_only(api):
    client, Session, _, me, uid = api
    other = {"X-User-Id": str(client.post("/users").json()["id"])}
    doc = RawDocument(source_type="email", source_ref="msg-1", title="เปิดรับสมัคร AI Camp", text="AI Camp ...")

    def fake_extract(d):
        return ExtractOutput(events=[ev("AI Camp")], input_tokens=1, output_tokens=1)

    with Session() as db:
        summary = save_email_events(db, uid, [doc], fake_extract)
        db.commit()
    assert summary.events_saved == 1

    assert [e["event"]["name"] for e in client.get("/me/events", headers=me).json()] == ["AI Camp"]
    assert client.get("/me/events", headers=other).json() == []
    with Session() as db:
        stored = db.query(SourceDocument).one()
        assert stored.source_ref == f"email:{uid}:msg-1"  # only the id + hash, no email text column


def test_report_counts_last_24h(api):
    client, Session, _, me, uid = api
    with Session() as db:
        log_action(db, [uid], "extract", "อ่านหน้า A")
        log_action(db, [uid], "calendar_add_draft", "ใส่นัด", undo_payload={"op": "delete", "event_id": "x"})
        log_action(db, [uid], "filter_out", "ตัด 2", reason="a\nb")
        log_action(db, [uid], "ask_user", "?", autonomy="asked")
        db.commit()

    r = client.get("/me/report", headers=me).json()
    assert r == {"pages_read": 1, "emails_read": 0, "calendar_changes": 1, "new_events": 0,
                 "filtered_out": 2, "pending_decisions": 1}


def test_cors_allows_the_frontend(api):
    client, *_ = api
    r = client.options("/health", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "GET"})
    assert r.headers.get("access-control-allow-origin") == "http://localhost:3000"


def test_times_are_sent_with_utc_timezone(api):
    client, Session, _, me, uid = api
    with Session() as db:
        log_action(db, [uid], "extract", "x")
        db.commit()
    created = client.get("/me/actions", headers=me).json()[0]["created_at"]
    assert created.endswith("Z") or created.endswith("+00:00")


def test_consent_is_recorded_and_deleted_with_the_user(api):
    client, Session, _, me, uid = api
    assert client.get("/me/consent", headers=me).json() is None
    assert client.post("/me/consent", json={}, headers=me).status_code == 201
    assert client.get("/me/consent", headers=me).json()["version"] == "2026-11"

    assert client.delete("/me", headers=me).status_code == 204
    from src.db import Consent
    with Session() as db:
        assert db.query(Consent).count() == 0  # PDPA: deleting the user deletes the consent row too
