"""Shapes of the data the API receives and sends back.

FastAPI reads these Pydantic classes to validate requests and to build the
interactive docs at /docs automatically.
"""

import re
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from src.models import EligibilityResult, Event

Lane = Literal["interested", "drafting", "applied", "awaiting_result", "done"]


class WatchedUrlIn(BaseModel):
    url: str = Field(examples=["https://mfu.ac.th/news/news-seminar.html"])
    follow_pattern: str | None = Field(None, examples=["news-detail"],
                                       description="Regex for detail links. Leave empty if the URL is an event page.")
    max_items: int = Field(5, ge=1, le=20, description="How many detail pages to read per run")

    @field_validator("url")
    @classmethod
    def must_be_http(cls, value: str) -> str:
        if not value.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return value

    @field_validator("follow_pattern")
    @classmethod
    def must_be_valid_regex(cls, value: str | None) -> str | None:
        if value:
            re.compile(value)  # raises a clear error now, instead of crashing a run later
        return value or None


class WatchedUrlOut(WatchedUrlIn):
    id: int
    created_at: datetime


class EventOut(BaseModel):
    id: int
    event: Event
    eligibility: EligibilityResult
    lane: Lane | None = None  # where it is on the user's board, if anywhere


class ApplicationIn(BaseModel):
    event_id: int
    lane: Lane


class ApplicationOut(ApplicationIn):
    id: int
    event_name: str
    updated_at: datetime


class AgentActionOut(BaseModel):
    id: int
    created_at: datetime
    kind: str
    summary: str
    reason: str | None
    source_ref: str | None
    autonomy: str  # auto | asked | approved | rejected | undone
    undoable: bool = False  # Scout changed something outside (calendar) and it isn't undone yet


class DecisionIn(BaseModel):
    """The user's answer to a "รอคุณตัดสินใจ" card."""

    choice: Literal["approve", "reject"]


class ReportOut(BaseModel):
    """The "รายงานตัว" at the top of the Scout page: what happened in the last 24 hours."""

    pages_read: int
    emails_read: int
    calendar_changes: int
    new_events: int
    filtered_out: int
    pending_decisions: int


class CalendarItemOut(BaseModel):
    """One thing on the user's week: an event day or a registration deadline."""

    date: date
    kind: Literal["event", "deadline"]
    event_id: int
    name: str
    lane: Lane | None = None


class CreatedUser(BaseModel):
    id: int


class RunSummaryOut(BaseModel):
    pages_read: int
    pages_skipped: int
    llm_calls: int
    events_saved: int
    input_tokens: int
    output_tokens: int
    errors: list[str]


class ConsentIn(BaseModel):
    version: str = Field("2026-11", description="Which privacy notice the user agreed to")


class ConsentOut(ConsentIn):
    agreed_at: datetime


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)  # long pastes cost money and hide tricks


class ChatIn(BaseModel):
    # The browser sends the recent conversation each time; the server stores none of it.
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)


class ChatOut(BaseModel):
    reply: str
    guard: Literal["secret", "crisis"] | None = None  # plain code answered, Claude never saw the message
    tools_used: list[str] = []


class BriefingItemOut(BaseModel):
    kind: Literal["deadline", "event", "decision", "new_event"]
    text: str
    days_left: int | None = None
    event_id: int | None = None
    urgent: bool = False


class BriefingOut(BaseModel):
    """Scout's morning summary: only what's coming up in the next 7 days."""

    day: date
    headline: str
    items: list[BriefingItemOut]
    lane_counts: dict[str, int]  # board lanes in Thai -> how many applications
    text: str  # the same summary as plain text (what LINE will get)


class LineStatusOut(BaseModel):
    available: bool             # is LINE set up on this server?
    linked: bool                # has this user linked their LINE?
    add_friend_url: str | None  # link to add Scout's LINE account as a friend


class LineCodeOut(BaseModel):
    code: str
    expires_at: datetime
    add_friend_url: str | None
    send_url: str | None = None  # opens the LINE chat with the code pre-typed (needs LINE_BOT_BASIC_ID)


class MorningRunOut(BaseModel):
    line_ready: bool
    sent: int
    quiet: int
    already_sent: int
    failed: int
