"""LINE: signature check, linking with a 6-digit code, and the morning summary job. Fake LINE only."""

import base64
import hashlib
import hmac
import json
from datetime import date, timedelta
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from src.agent.briefing import Briefing, BriefingItem
from src.api.app import create_app
from src.db import AgentAction, Application, NotificationChannel
from src.morning import should_send
from src.notify import linking
from src.notify.line import LineClient, LineError, verify_signature
from tests.test_api import seed_events
from src.models import Eligibility, Event, FieldConfidence

SECRET = "line-secret"
JOB = "job-secret"


class FakeLine:
    def __init__(self, fail=False):
        self.pushed, self.replies, self.fail = [], [], fail

    def push(self, to, text):
        if self.fail:
            raise LineError("LINE push failed with HTTP 429")
        self.pushed.append((to, text))

    def reply(self, token, text):
        self.replies.append((token, text))


@pytest.fixture
def env(tmp_path):
    line = FakeLine()
    app = create_app(f"sqlite:///{tmp_path / 'line.db'}", line_client=line, line_secret=SECRET, job_secret=JOB)
    client = TestClient(app)
    me = {"X-User-Id": str(client.post("/users").json()["id"])}
    return SimpleNamespace(client=client, line=line, me=me, Session=app.state.session_factory)


def sign(body: bytes) -> str:
    return base64.b64encode(hmac.new(SECRET.encode(), body, hashlib.sha256).digest()).decode()


def send(client, *events, signature=None):
    body = json.dumps({"events": list(events)}).encode()
    return client.post("/line/webhook", content=body,
                       headers={"X-Line-Signature": signature or sign(body), "Content-Type": "application/json"})


def text_event(text, who="U1"):
    return {"type": "message", "replyToken": "r", "source": {"type": "user", "userId": who},
            "message": {"type": "text", "text": text}}


# ---- signature + client ----------------------------------------------------------

def test_signature():
    body = b'{"events":[]}'
    assert verify_signature(body, sign(body), SECRET)
    assert not verify_signature(body + b" ", sign(body), SECRET)
    assert not verify_signature(body, None, SECRET) and not verify_signature(body, sign(body), "")


def test_client_sends_bearer_token_and_hides_error_body():
    calls = []

    class Http:
        def post(self, url, json, timeout, headers):
            calls.append((url, json, headers))
            return SimpleNamespace(status_code=200 if len(calls) == 1 else 400, text="token=abc")

    line = LineClient("tok", session=Http())
    line.push("U1", "hi")
    assert calls[0][0].endswith("/push") and calls[0][2]["Authorization"] == "Bearer tok"
    assert calls[0][1]["messages"] == [{"type": "text", "text": "hi"}]
    with pytest.raises(LineError) as e:
        line.reply("r", "x")
    assert "abc" not in str(e.value)


# ---- linking ---------------------------------------------------------------------

def test_fake_webhook_is_refused(env):
    assert send(env.client, text_event("123456"), signature="wrong").status_code == 401


def test_link_with_code_then_unfollow(env):
    assert env.client.get("/me/line", headers=env.me).json()["linked"] is False
    code = env.client.post("/me/line/code", headers=env.me).json()["code"]
    assert len(code) == 6 and code.isdigit()

    assert send(env.client, text_event(f" {code} ")).status_code == 200
    assert env.line.replies[-1][1] == linking.LINKED
    assert env.client.get("/me/line", headers=env.me).json()["linked"] is True
    assert send(env.client, text_event(code)) and env.line.replies[-1][1] == linking.BAD_CODE  # single use

    send(env.client, {"type": "unfollow", "source": {"type": "user", "userId": "U1"}})
    assert env.client.get("/me/line", headers=env.me).json()["linked"] is False


def test_expired_and_wrong_codes_and_guessing_limit(env):
    with env.Session() as db:
        row = linking.new_code(db, 1)
        row.expires_at = row.expires_at - timedelta(minutes=30)
        db.commit()
        code = row.code
    send(env.client, text_event(code))
    assert env.line.replies[-1][1] == linking.BAD_CODE
    for _ in range(linking.MAX_WRONG_CODES):
        send(env.client, text_event("000000", who="U9"))
    send(env.client, text_event("000000", who="U9"))
    assert env.line.replies[-1][1] == linking.TOO_MANY


def test_other_messages_get_fixed_answers_and_groups_are_ignored(env):
    send(env.client, {"type": "follow", "replyToken": "r", "source": {"type": "user", "userId": "U1"}})
    assert env.line.replies[-1][1] == linking.WELCOME
    send(env.client, text_event("รหัสผ่านคือ Mfu@2026"))
    assert "รหัสผ่าน" in env.line.replies[-1][1] and "Mfu@2026" not in env.line.replies[-1][1]
    send(env.client, text_event("มีค่ายอะไรบ้าง"))
    assert env.line.replies[-1][1].startswith("ตอนนี้ Scout ทาง LINE")
    n = len(env.line.replies)
    send(env.client, {**text_event("123456"), "source": {"type": "group", "groupId": "G"}})
    assert len(env.line.replies) == n


def test_unlink_from_settings(env):
    code = env.client.post("/me/line/code", headers=env.me).json()["code"]
    send(env.client, text_event(code))
    assert env.client.delete("/me/line", headers=env.me).status_code == 204
    assert env.client.get("/me/line", headers=env.me).json()["linked"] is False


def test_line_off_when_not_configured(tmp_path):
    client = TestClient(create_app(f"sqlite:///{tmp_path / 'x.db'}", line_client=None, line_secret="", job_secret=""))
    me = {"X-User-Id": str(client.post("/users").json()["id"])}
    assert client.get("/me/line", headers=me).json()["available"] is False
    assert client.post("/me/line/code", headers=me).status_code == 503
    assert client.post("/jobs/morning").status_code == 403
    no_line = TestClient(create_app(f"sqlite:///{tmp_path / 'y.db'}", line_client=None, line_secret="", job_secret="s"))
    assert no_line.post("/jobs/morning", headers={"X-Job-Secret": "s"}).json()["line_ready"] is False


# ---- morning job -----------------------------------------------------------------

def briefing(day, *urgent_flags):
    return Briefing(day=day, headline="h", items=[BriefingItem("deadline", "t", 1, 1, u) for u in urgent_flags])


def test_should_send_only_urgent_or_monday_lookahead():
    tuesday, monday = date(2026, 12, 1), date(2026, 12, 7)
    assert should_send(briefing(tuesday, True))
    assert not should_send(briefing(tuesday, False))
    assert should_send(briefing(monday, False))
    assert not should_send(briefing(monday))


def link(env, who="U1"):
    code = env.client.post("/me/line/code", headers=env.me).json()["code"]
    send(env.client, text_event(code, who))


def put_on_board(env, days_to_deadline):
    e = Event(name="Git Workshop", category="workshop", registration_deadline=date.today() + timedelta(days=days_to_deadline),
              eligibility=Eligibility(), confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=1))
    [event_id] = seed_events(env.Session, e)
    with env.Session() as db:
        db.add(Application(user_id=1, event_id=event_id, lane="interested"))
        db.commit()


def test_job_needs_the_secret(env):
    assert env.client.post("/jobs/morning").status_code == 403
    assert env.client.post("/jobs/morning", headers={"X-Job-Secret": "nope"}).status_code == 403


def test_job_sends_urgent_once_a_day_and_logs_it(env):
    link(env)
    put_on_board(env, 1)
    first = env.client.post("/jobs/morning", headers={"X-Job-Secret": JOB}).json()
    assert first == {"line_ready": True, "sent": 1, "quiet": 0, "already_sent": 0, "failed": 0}
    to, text = env.line.pushed[0]
    assert to == "U1" and "ปิดรับพรุ่งนี้: Git Workshop" in text and "Scout เป็น AI" in text
    second = env.client.post("/jobs/morning", headers={"X-Job-Secret": JOB}).json()
    assert second["already_sent"] == 1 and len(env.line.pushed) == 1
    with env.Session() as db:
        assert db.query(AgentAction).filter_by(kind="line_briefing").count() == 1


def test_job_stays_quiet_without_urgent_things(env):
    link(env)
    put_on_board(env, 6)
    body = env.client.post("/jobs/morning", headers={"X-Job-Secret": JOB}).json()
    if date.today().weekday() == 0:  # Monday: weekly look-ahead is sent
        assert body["sent"] == 1
    else:
        assert body["quiet"] == 1 and env.line.pushed == []


def test_job_counts_failures(env):
    link(env)
    put_on_board(env, 1)
    env.line.fail = True
    assert env.client.post("/jobs/morning", headers={"X-Job-Secret": JOB}).json()["failed"] == 1
    with env.Session() as db:
        assert db.query(NotificationChannel).count() == 1  # a failed push doesn't unlink anyone


def test_send_url_opens_chat_with_code():
    from src.api.app import line_send_url
    assert line_send_url(None, "123456") is None  # no basic id: the web app shows the code only
    assert line_send_url("@123abcd", "123456") == "https://line.me/R/oaMessage/%40123abcd/?123456"


def test_add_friend_link_from_basic_id():
    from src.api.app import line_add_friend_url
    assert line_add_friend_url(None) is None  # nothing set: the web app uses its own fallback link
    assert line_add_friend_url("@847abcd") == "https://line.me/R/ti/p/%40847abcd"  # LINE's documented form
