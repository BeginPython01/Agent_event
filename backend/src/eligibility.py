"""Can this user join this event? Plain code, no LLM.

YOU write this file (project rule). The tests in tests/test_eligibility.py
describe what it must do. Run them with:

    python -m pytest tests/test_eligibility.py -q

Why no LLM here: the rules are simple comparisons (age, level, fee...), code
is free, fast, and gives the same answer every time, so it's easy to test.

The golden rule from the brief: when we're not sure, answer "unsure" and
explain why. Never hide an event on weak evidence.

Checklist of what the tests expect (read the tests for exact cases):
- age_min / age_max (you only know birth_year, so the real age is one of 2 numbers)
- birth_year_min / birth_year_max
- student_only
- allowed_levels
- allowed_majors (names vary a lot, so a non-match should only be a doubt)
- nationality ("ไทย", "Thai", "Thailand" should mean the same thing)
- fee_amount vs user.max_fee
- other_conditions: show them in reasons, don't judge them
- event.confidence.eligibility is low -> never "not_eligible", use "unsure"
- reasons are short Thai sentences the user can read
"""

from datetime import date

from src.models import EligibilityResult, Event, UserProfile


def check_eligibility(event: Event, user: UserProfile, today: date | None = None) -> EligibilityResult:
    """Compare the event's conditions with the user's profile.

    Returns EligibilityResult(status=..., reasons=[...]) where status is
    "eligible", "not_eligible" or "unsure".
    """
    # TODO(Yene): replace this placeholder with your own code.
    # Until then everything is "unsure", so the app still runs and never hides
    # an event (it follows the golden rule while you work on it).
    return EligibilityResult(status="unsure", reasons=["ยังไม่ได้เขียน eligibility check"])
