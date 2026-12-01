"""Live numbers from the real database, for brief section 7 and the video.

    python -m src.eval.metrics            # prints the numbers, writes metrics/live/<date>.md + .json

Only counts, never names, emails or event text, so the report is safe to commit.
Actions are logged once per user who watches a page, so page counts are "per student timeline".
Accuracy numbers (extraction, triage) need a hand-checked test set: that's a separate script.
"""

import json
from collections import Counter
from datetime import date
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.db import AgentAction, Application, NotificationChannel, User, make_session_factory, user_profile
from src.eligibility import check_eligibility
from src.extract import is_past
from src.models import Event
from src.pipeline import user_event_rows

REPORT_DIR = Path(__file__).resolve().parents[3] / "metrics" / "live"
CALENDAR_KINDS = ("calendar_add_draft", "calendar_move", "reminder_set")


def pct(part: int, whole: int) -> float | None:
    return round(100 * part / whole, 1) if whole else None


def collect(db: Session, today: date | None = None) -> dict:
    today = today or date.today()
    kinds = Counter(dict(db.execute(select(AgentAction.kind, func.count()).group_by(AgentAction.kind)).all()))

    # Agent trust: Scout's own calendar actions that the student did NOT undo.
    auto = db.execute(select(AgentAction.autonomy).where(
        AgentAction.kind.in_(CALENDAR_KINDS), AgentAction.undo_payload.is_not(None))).scalars().all()
    undone = sum(a == "undone" for a in auto)
    # Questions Scout asked ("รอคุณตัดสินใจ") and how the student answered.
    answers = Counter(db.scalars(select(AgentAction.autonomy).where(AgentAction.kind == "ask_user")).all())

    # Eligibility right now, over every upcoming event each student can see.
    elig = Counter()
    for user in db.scalars(select(User)):
        profile = user_profile(user)
        for row in user_event_rows(db, user):
            event = Event.model_validate(row.data)
            if not is_past(event, today):
                elig[check_eligibility(event, profile, today).status] += 1
    seen = sum(elig.values())

    pages_changed, pages_same = kinds["extract"], kinds["skip_unchanged"]
    lanes = Counter(db.scalars(select(Application.lane)).all())
    return {
        "date": today.isoformat(),
        "users": db.scalar(select(func.count()).select_from(User)),
        "line_linked": db.scalar(select(func.count()).select_from(NotificationChannel)
                                 .where(NotificationChannel.kind == "line")),
        "agent_trust": {
            "auto_calendar_actions": len(auto), "undone": undone,
            "kept_pct": pct(len(auto) - undone, len(auto)),
        },
        "decisions": {
            "asked": sum(answers.values()), "approved": answers["approved"], "rejected": answers["rejected"],
            "waiting": answers["asked"],
            "approved_pct": pct(answers["approved"], answers["approved"] + answers["rejected"]),
        },
        "eligibility": {
            "events_seen": seen, **{k: elig[k] for k in ("eligible", "unsure", "not_eligible")},
            "filter_rate_pct": pct(elig["not_eligible"], seen), "unsure_pct": pct(elig["unsure"], seen),
        },
        "cost": {
            "pages_changed": pages_changed, "pages_unchanged": pages_same,
            "skipped_llm_pct": pct(pages_same, pages_changed + pages_same),
        },
        "engagement": {
            "calendar_drafts": kinds["calendar_add_draft"], "calendar_moves": kinds["calendar_move"],
            "board": {lane: lanes[lane] for lane in ("interested", "drafting", "applied", "awaiting_result", "done")},
            "line_summaries_sent": kinds["line_briefing"],
        },
    }


def show(value) -> str:
    return "–" if value is None else f"{value}%"


def to_markdown(m: dict) -> str:
    t, d, e, c, g = m["agent_trust"], m["decisions"], m["eligibility"], m["cost"], m["engagement"]
    rows = [
        ("Users", m["users"], f"{m['line_linked']} linked LINE"),
        ("Agent trust (kept, not undone)", show(t["kept_pct"]), f"{t['undone']} of {t['auto_calendar_actions']} undone"),
        ("Decisions approved", show(d["approved_pct"]), f"{d['approved']} yes · {d['rejected']} no · {d['waiting']} waiting"),
        ("Filter rate (can't join)", show(e["filter_rate_pct"]), f"{e['not_eligible']} of {e['events_seen']} events"),
        ("Unsure", show(e["unsure_pct"]), f"{e['unsure']} of {e['events_seen']} events"),
        ("Pages that skipped the LLM", show(c["skipped_llm_pct"]), f"{c['pages_unchanged']} unchanged · {c['pages_changed']} read by Claude"),
        ("Calendar drafts / moves", f"{g['calendar_drafts']} / {g['calendar_moves']}", ""),
        ("LINE summaries sent", g["line_summaries_sent"], ""),
        ("Board", " · ".join(f"{k} {v}" for k, v in g["board"].items()), ""),
    ]
    lines = [f"# Scout live numbers ({m['date']})", "", "| Metric | Value | Detail |", "|---|---|---|"]
    lines += [f"| {a} | {b} | {c} |" for a, b, c in rows]
    lines += ["", "Counts only, no personal data. Page counts are per student timeline."]
    return "\n".join(lines)


def main():
    load_dotenv()
    with make_session_factory()() as db:
        m = collect(db)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    (REPORT_DIR / f"{m['date']}.json").write_text(json.dumps(m, indent=2), encoding="utf-8")
    md = to_markdown(m)
    (REPORT_DIR / f"{m['date']}.md").write_text(md, encoding="utf-8")
    print(md)


if __name__ == "__main__":
    main()
