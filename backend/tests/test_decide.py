"""Tests for src/agent/decide.py: one test per row of the autonomy table (brief 4.1)."""

from datetime import date

import pytest

from src.agent.decide import ExistingCalendarEvent, decide
from src.models import EmailInsight

APP = 7
SCOUT_EVENT = ExistingCalendarEvent("cal-1", created_by_scout=True, is_draft=True)
CONFIRMED_EVENT = ExistingCalendarEvent("cal-1", created_by_scout=True, is_draft=False)
USER_EVENT = ExistingCalendarEvent("cal-2", created_by_scout=False, is_draft=False)


def insight(category, start=date(2026, 12, 10), confidence=0.95) -> EmailInsight:
    return EmailInsight(category=category, event_name="AI Workshop", event_start=start, confidence=confidence)


# --- auto: do it now, undo-able ---------------------------------------------
def test_confirmation_adds_a_draft():
    d = decide(insight("registration_confirmed"), APP, None)
    assert (d.action, d.autonomy) == ("calendar_add_draft", "auto")


def test_reschedule_moves_scouts_own_draft():
    d = decide(insight("schedule_changed"), APP, SCOUT_EVENT)
    assert (d.action, d.autonomy) == ("calendar_move", "auto")


def test_reminder_on_scouts_event_sets_reminder():
    d = decide(insight("organizer_reminder"), APP, SCOUT_EVENT)
    assert (d.action, d.autonomy) == ("reminder_set", "auto")


def test_new_opportunity_goes_to_extract_and_unrelated_is_ignored():
    assert decide(insight("new_opportunity"), None, None).action == "route_to_extract"
    assert decide(insight("unrelated"), None, None).action == "ignore"


# --- never: user's own events are off limits ---------------------------------
@pytest.mark.parametrize("category", ["schedule_changed", "organizer_reminder"])
def test_never_edits_an_event_the_user_made(category):
    d = decide(insight(category), APP, USER_EVENT)
    assert (d.action, d.autonomy) == ("ask_user", "never")


# --- ask: the student already said yes to this date ---------------------------
def test_reschedule_asks_before_moving_a_confirmed_event():
    d = decide(insight("schedule_changed"), APP, CONFIRMED_EVENT)
    assert (d.action, d.autonomy) == ("ask_move", "ask")
    assert "10/12/2026" in d.reason  # the card says exactly which date a "yes" moves it to


# --- ask: not enough to act safely ------------------------------------------
@pytest.mark.parametrize("category", ["registration_confirmed", "schedule_changed", "organizer_reminder", "unrelated"])
def test_low_confidence_always_asks(category):
    d = decide(insight(category, confidence=0.4), APP, SCOUT_EVENT)
    assert (d.action, d.autonomy) == ("ask_user", "ask")


def test_no_matching_application_asks():
    d = decide(insight("registration_confirmed"), None, None)
    assert d.autonomy == "ask"
    assert "งานไหน" in d.reason


def test_missing_date_asks_instead_of_guessing():
    assert decide(insight("registration_confirmed", start=None), APP, None).autonomy == "ask"
    assert decide(insight("schedule_changed", start=None), APP, SCOUT_EVENT).autonomy == "ask"


def test_result_announced_asks():
    assert decide(insight("result_announced"), APP, SCOUT_EVENT).autonomy == "ask"


def test_confirmation_with_existing_event_does_nothing():
    assert decide(insight("registration_confirmed"), APP, SCOUT_EVENT).action == "ignore"
