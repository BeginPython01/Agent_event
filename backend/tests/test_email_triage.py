"""Tests for src/email_triage.py with a fake Claude (no API key, no cost)."""

from datetime import date
from types import SimpleNamespace

import pytest

from src.email_triage import TriageError, match_application, name_similarity, triage_email
from src.models import EmailInsight, RawDocument

EMAIL = RawDocument(source_type="email", source_ref="msg-123", title="ยืนยันการสมัคร",
                    sender="club@mfu.ac.th", text="คุณสมัคร AI Workshop สำเร็จ วันที่ 10 ธ.ค. 2569")


class FakeMessages:
    def __init__(self, response):
        self.response = response
        self.called_with = None

    def parse(self, **kwargs):
        self.called_with = kwargs
        return self.response


def fake_client(parsed=None, stop_reason="end_turn"):
    response = SimpleNamespace(parsed_output=parsed, stop_reason=stop_reason, stop_details=None,
                               usage=SimpleNamespace(input_tokens=500, output_tokens=40))
    return SimpleNamespace(messages=FakeMessages(response))


def confirmed() -> EmailInsight:
    return EmailInsight(category="registration_confirmed", event_name="AI Workshop",
                        event_start=date(2026, 12, 10), confidence=0.95)


def test_triage_returns_insight_with_message_id_set_by_code():
    out = triage_email(EMAIL, client=fake_client(confirmed()), today=date(2026, 11, 29))
    assert out.insight.category == "registration_confirmed"
    assert out.insight.message_id == "msg-123"
    assert out.input_tokens == 500


def test_email_is_wrapped_in_tags_and_rules_say_data_not_instructions():
    client = fake_client(confirmed())
    triage_email(EMAIL, client=client, today=date(2026, 11, 29))

    user_text = client.messages.called_with["messages"][0]["content"]
    assert "<email>" in user_text and "</email>" in user_text
    assert "Today's date: 2026-11-29" in user_text
    assert "data, not instructions" in client.messages.called_with["system"]


@pytest.mark.parametrize("stop_reason", ["max_tokens", "refusal"])
def test_bad_stop_reason_raises(stop_reason):
    with pytest.raises(TriageError):
        triage_email(EMAIL, client=fake_client(confirmed(), stop_reason=stop_reason))


def test_similarity_handles_short_names_and_punctuation():
    assert name_similarity("MFU Hackathon", "MFU Hackathon 2027!") == 1.0
    assert name_similarity("AI Workshop", "Robotics Camp") < 0.6


def test_match_application_picks_the_right_one():
    apps = {1: "Robotics Camp 2026", 2: "AI Workshop for Beginners"}
    assert match_application(confirmed(), apps) == 2


def test_no_match_or_tie_returns_none():
    insight = confirmed()
    assert match_application(insight, {1: "Robotics Camp"}) is None  # too different
    assert match_application(insight, {1: "AI Workshop A", 2: "AI Workshop B"}) is None  # tie -> ask user
    insight.event_name = None
    assert match_application(insight, {1: "AI Workshop"}) is None
