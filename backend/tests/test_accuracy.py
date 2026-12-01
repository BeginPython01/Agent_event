"""The accuracy scorer must be right before its numbers mean anything. No API calls."""

import json
from datetime import date
from types import SimpleNamespace

from src.eval import accuracy
from src.models import Eligibility, Event, FieldConfidence

CONF = FieldConfidence(registration_deadline=1, event_dates=1, eligibility=1)


def perfect(case_id: str) -> list[Event]:
    """What a perfect extractor would return for the example pages."""
    if case_id == "web-git-workshop":
        return [Event(name="Workshop Git & GitHub", category="workshop", registration_deadline=date(2026, 12, 1),
                      event_start=date(2026, 12, 5), activity_hours=3,
                      eligibility=Eligibility(allowed_years=[1], student_only=True), confidence=CONF)]
    if case_id == "web-hackathon":
        return [Event(name="MFU Hackathon 2027", category="hackathon", registration_deadline=date(2027, 1, 31),
                      event_start=date(2027, 2, 20), event_end=date(2027, 2, 21), fee_amount=0,
                      eligibility=Eligibility(allowed_levels=["undergraduate"], nationality=["Thai"]), confidence=CONF)]
    return [Event(name="ค่ายอาสาพัฒนาชนบท ครั้งที่ 12", category="camp", eligibility=Eligibility(),
                  confidence=FieldConfidence(registration_deadline=0, event_dates=0, eligibility=0))]


def test_example_answers_are_consistent_with_a_perfect_extractor():
    for case in accuracy.load_cases():
        result = accuracy.score_case(case, perfect(case.id))
        assert [r for r in result["rows"] if not r["ok"]] == [], case.id


def test_wrong_missed_extra_and_invented_are_counted():
    case = next(c for c in accuracy.load_cases() if c.id == "web-camp-no-dates")
    invented = Event(name="ค่ายอาสา", category="camp", registration_deadline=date(2026, 12, 20), fee_amount=0,
                     eligibility=Eligibility(), confidence=CONF)
    other = Event(name="Something else", category="talk", eligibility=Eligibility(), confidence=CONF)
    r = accuracy.score_case(case, [invented, other])
    assert r["found"] == 1 and r["extra"] == 1
    assert {row["field"] for row in r["rows"] if row["invented"]} == {"registration_deadline", "fee_amount"}
    missed = accuracy.score_case(case, [other])
    assert missed["found"] == 0 and all(row["got"] == "(missed)" and not row["ok"] for row in missed["rows"])


def test_same():
    assert accuracy.same(0, 0.0) and accuracy.same(None, None) and accuracy.same("2026-12-01", "2026-12-01")
    assert not accuracy.same(None, 0) and not accuracy.same(0, None) and not accuracy.same(1, True)


def test_run_report_and_regrade(tmp_path, monkeypatch):
    monkeypatch.setattr(accuracy, "REPORT_DIR", tmp_path)
    by_ref = {c.doc.source_ref: c.id for c in accuracy.load_cases()}
    monkeypatch.setattr(accuracy, "extract_events",
                        lambda doc, client, today: SimpleNamespace(events=perfect(by_ref[doc.source_ref])))
    saved = accuracy.run(client=None, model="fake")
    assert saved["summary"]["invented_values"] == 0
    assert saved["summary"]["fields_correct"].split("/")[0] == saved["summary"]["fields_correct"].split("/")[1]
    path = accuracy.write_report(saved)
    assert "Fields correct" in path.read_text(encoding="utf-8")
    again = accuracy.regrade(path.with_suffix(".json"))
    assert again["summary"] == saved["summary"]
    json.loads(path.with_suffix(".json").read_text(encoding="utf-8"))
