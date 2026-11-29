"""Is this the same event we already have? (web page vs email, or two pages)

The same workshop is often posted on the faculty page, the university news
page AND sent by email. Without this, the user would see it three times.

Plain code, no LLM: compare names (fuzzy) and dates (exact). We only call two
events "the same" when we're quite sure; a missed duplicate is a small
annoyance, but a wrong merge would hide a real event.
"""

import re
from difflib import SequenceMatcher

from src.models import Event

SAME_NAME_THRESHOLD = 0.8  # stricter than email matching: a wrong merge hides an event


def _normalize(name: str) -> str:
    """Lowercase, drop punctuation and extra spaces: 'MFU Hackathon 2027!' -> 'mfu hackathon 2027'."""
    name = re.sub(r"[^\w\s]", " ", name.lower())
    return " ".join(name.split())


def name_similarity(a: str, b: str) -> float:
    """0.0-1.0. 1.0 if one name contains the other (emails/posts often shorten names)."""
    a, b = _normalize(a), _normalize(b)
    if not a or not b:
        return 0.0
    if a in b or b in a:
        return 1.0
    return SequenceMatcher(None, a, b).ratio()


def is_same_event(a: Event, b: Event) -> bool:
    """Same name (fuzzy) and no conflicting start date."""
    if a.event_start and b.event_start and a.event_start != b.event_start:
        return False  # different days -> e.g. "Workshop Git รุ่น 1" vs "รุ่น 2"
    if not (a.event_start and b.event_start) and a.registration_deadline != b.registration_deadline:
        # Without both start dates, the name alone is too weak; require the same deadline too.
        return False
    return name_similarity(a.name, b.name) >= SAME_NAME_THRESHOLD


def find_duplicate(new: Event, existing: dict[int, Event]) -> int | None:
    """Return the id of an existing event that is the same as `new`, or None."""
    for event_id, old in existing.items():
        if is_same_event(new, old):
            return event_id
    return None
