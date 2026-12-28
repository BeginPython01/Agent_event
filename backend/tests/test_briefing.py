"""Morning summary: only what's coming up, most urgent first, dates always right."""

from datetime import date, datetime, timedelta, timezone

from fastapi.testclient import TestClient

from src.agent.briefing import MAX_ITEMS, briefing_text, build_briefing
from src.api.app import create_app
from src.api.schemas import ApplicationOut, CalendarItemOut, EventOut
from src.models import Eligibility, EligibilityResult, Event, FieldConfidence

TODAY = date(2026, 12, 1)
NOW = datetime(2026, 12, 1, tzinfo=timezone.utc)


def cal(days, kind, name, lane, event_id=1):
    return CalendarItemOut(date=TODAY + timedelta(days=days), kind=kind, event_id=event_id, name=name, lane=lane)


def ev(event_id, name, days, status="eligible", lane=None):
    e = Event(name=name, category="talk", registration_deadline=TODAY + timedelta(days=days), eligibility=Eligibility(),
              confidence=FieldConfidence(registration_deadline=1, event_dates=1, eligibility=1))
    return EventOut(id=event_id, event=e, lane=lane, eligibility=EligibilityResult(status=status))


def app_row(lane, name="x"):
    return ApplicationOut(id=1, event_id=1, lane=lane, event_name=name, updated_at=NOW)


def test_urgent_deadline_comes_first_with_a_nudge():
    b = build_briefing(
        calendar=[cal(6, "event", "Hackathon", "applied"), cal(1, "deadline", "Git Workshop", "drafting")],
        events=[], applications=[], pending_decisions=0, today=TODAY)
    assert b.items[0].text == "ปิดรับพรุ่งนี้: Git Workshop (ร่างไว้แล้ว อย่าลืมกดส่งนะ)"
    assert b.items[0].urgent and "ด่วน" in b.headline


def test_order_is_urgent_then_saved_then_new_events():
    """Like a mom: first what matters and what you saved, then other things that close soon."""
    b = build_briefing(
        calendar=[cal(6, "deadline", "Saved, closes later", "interested", 1), cal(2, "deadline", "Saved, closes soon", "interested", 2)],
        events=[ev(3, "Not saved, closes first", 1)], applications=[], pending_decisions=0, today=TODAY)
    assert [i.event_id for i in b.items] == [2, 1, 3]


def test_only_upcoming_things():
    b = build_briefing(
        calendar=[cal(10, "deadline", "Far away", "interested"), cal(-1, "deadline", "Gone", "interested")],
        events=[ev(5, "Next month", 30)], applications=[], pending_decisions=0, today=TODAY)
    assert b.items == []
    assert "ไม่มีอะไรด่วน" in b.headline


def test_sent_applications_dont_nag_about_deadlines():
    b = build_briefing(calendar=[cal(1, "deadline", "Already applied", "applied")],
                       events=[], applications=[], pending_decisions=0, today=TODAY)
    assert b.items == []


def test_new_events_skip_board_and_not_eligible_and_flag_unsure():
    b = build_briefing(calendar=[], applications=[], pending_decisions=0, today=TODAY, events=[
        ev(1, "On board", 2, lane="interested"),
        ev(2, "Nurses only", 2, status="not_eligible"),
        ev(3, "AI Camp", 4, status="unsure"),
    ])
    assert [i.text for i in b.items] == ["งานใหม่ ปิดรับอีก 4 วัน: AI Camp (ยังไม่แน่ใจว่าสมัครได้ เช็กกับผู้จัดก่อนนะ)"]


def test_decisions_and_lane_counts_and_item_limit():
    many = [cal(2, "deadline", f"E{i}", "interested", i) for i in range(10)]
    b = build_briefing(calendar=many, events=[], pending_decisions=2, today=TODAY,
                       applications=[app_row("applied"), app_row("applied"), app_row("awaiting_result"), app_row("done")])
    assert len(b.items) == MAX_ITEMS
    assert b.lane_counts == {"สมัครแล้ว": 2, "รอประกาศผล": 1}
    text = briefing_text(b)
    assert "Scout รอคำตอบจากคุณ 2 เรื่อง" in text and "ตอนนี้: สมัครแล้ว 2 · รอประกาศผล 1" in text
    assert "Scout เป็น AI" in text


def test_briefing_endpoint(tmp_path):
    client = TestClient(create_app(f"sqlite:///{tmp_path / 'b.db'}"))
    me = {"X-User-Id": str(client.post("/users").json()["id"])}
    body = client.get("/me/briefing", headers=me).json()
    assert body["items"] == [] and "อรุณสวัสดิ์" in body["headline"] and body["text"].startswith("อรุณสวัสดิ์")
