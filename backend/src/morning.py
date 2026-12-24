"""Send each LINE-linked student their morning summary.

Run by a schedule every morning (GitHub Actions calls POST /jobs/morning, see docs/line.md).

The "caring mom, not a nag" rules, all plain code:
- send only when something is urgent (due within 3 days, or Scout is waiting for an answer),
  plus a weekly look-ahead on Monday if anything is coming up at all
- quiet days get no message (also keeps us inside LINE's free 200 messages/month)
- at most one summary per student per day, even if the job runs twice
- every message sent is written to Scout's timeline, so the student can see what Scout did
"""

from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import date, datetime, time, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.agent.actions import log_action
from src.agent.briefing import Briefing, briefing_text
from src.db import AgentAction, NotificationChannel, User
from src.notify.line import LineClient, LineError

KIND = "line_briefing"  # timeline kind for "sent the summary on LINE"
MONDAY = 0


@dataclass
class MorningSummary:
    sent: int = 0
    quiet: int = 0          # nothing urgent today, no message
    already_sent: int = 0   # job ran twice
    failed: int = 0
    errors: list[str] = field(default_factory=list)


def should_send(b: Briefing) -> bool:
    if any(i.urgent for i in b.items):
        return True
    return b.day.weekday() == MONDAY and bool(b.items)


def sent_today(db: Session, user_id: int, today: date) -> bool:
    start = datetime.combine(today, time.min).astimezone(timezone.utc)  # midnight in Thailand, written in UTC
    return db.scalar(select(AgentAction.id).where(
        AgentAction.user_id == user_id, AgentAction.kind == KIND, AgentAction.created_at >= start)) is not None


def send_morning_briefings(db: Session, line: LineClient, briefing_for: Callable[[User, Session], Briefing],
                           today: date | None = None) -> MorningSummary:
    today = today or date.today()
    summary = MorningSummary()
    channels = db.scalars(select(NotificationChannel).where(NotificationChannel.kind == "line")).all()
    for ch in channels:
        user = db.get(User, ch.user_id)
        if sent_today(db, user.id, today):
            summary.already_sent += 1
            continue
        b = briefing_for(user, db)
        if not should_send(b):
            summary.quiet += 1
            continue
        try:
            line.push(ch.address, briefing_text(b))
        except LineError as e:
            summary.failed += 1
            summary.errors.append(f"user {user.id}: {e}")
            continue
        urgent = sum(i.urgent for i in b.items)
        log_action(db, [user.id], KIND, f"ส่งสรุปเช้าทาง LINE ({len(b.items)} เรื่อง, ด่วน {urgent})")
        db.commit()
        summary.sent += 1
    return summary
