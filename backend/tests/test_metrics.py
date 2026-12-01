"""Live numbers (brief section 7) and the scheduled pipeline job."""

from datetime import date, timedelta

from fastapi.testclient import TestClient

from src.agent.actions import log_action
from src.api.app import create_app
from src.db import AgentAction, User, WatchedUrl, make_session_factory
from src.eval.metrics import collect, pct, to_markdown
from src.models import Eligibility, Event, FieldConfidence
from tests.test_api import LISTING, seed_events


def event(name, **eligibility):
    return Event(name=name, category="talk", registration_deadline=date.today() + timedelta(days=5),
                 eligibility=Eligibility(**eligibility),
                 confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=1))


def test_pct():
    assert pct(1, 4) == 25.0 and pct(0, 0) is None


def test_collect_counts_trust_decisions_eligibility_and_cost(tmp_path):
    Session = make_session_factory(f"sqlite:///{tmp_path / 'm.db'}")
    seed_events(Session, event("Open talk"), event("Masters only", allowed_levels=["postgraduate"]))
    with Session() as db:
        u = User(interests=[], level="undergraduate", major="Software Engineering")
        db.add(u)
        db.flush()
        db.add(WatchedUrl(user_id=u.id, url=LISTING))
        for undo in (True, True, True, False):
            log_action(db, [u.id], "calendar_add_draft", "x", undo_payload={"op": "delete", "event_id": "c"})
            if not undo:
                db.query(AgentAction).order_by(AgentAction.id.desc()).first().autonomy = "undone"
        log_action(db, [u.id], "ask_user", "q1", autonomy="approved")
        log_action(db, [u.id], "ask_user", "q2", autonomy="rejected")
        log_action(db, [u.id], "ask_user", "q3", autonomy="asked")
        for kind in ("skip_unchanged", "skip_unchanged", "skip_unchanged", "extract"):
            log_action(db, [u.id], kind, "page")
        db.commit()
        m = collect(db)
    assert m["users"] == 1
    assert m["agent_trust"] == {"auto_calendar_actions": 4, "undone": 1, "kept_pct": 75.0}
    assert m["decisions"]["approved_pct"] == 50.0 and m["decisions"]["waiting"] == 1
    assert m["eligibility"]["events_seen"] == 2 and m["eligibility"]["not_eligible"] == 1
    assert m["cost"]["skipped_llm_pct"] == 75.0
    md = to_markdown(m)
    assert "| Agent trust (kept, not undone) | 75.0% |" in md and "Open talk" not in md  # no event text


def test_pipeline_job_needs_secret_and_runs(tmp_path):
    client = TestClient(create_app(f"sqlite:///{tmp_path / 'p.db'}", job_secret="s"))
    assert client.post("/jobs/pipeline").status_code == 403
    body = client.post("/jobs/pipeline", headers={"X-Job-Secret": "s"}).json()
    assert body["pages_read"] == 0 and body["errors"] == []  # nobody watches anything yet: nothing to do
