"""Extraction + eligibility accuracy against a hand-checked test set (brief section 7).

    python -m src.eval.accuracy                     # needs ANTHROPIC_API_KEY, ~1 Claude call per page
    python -m src.eval.accuracy --regrade ../metrics/accuracy/2026-12-02.json   # re-score saved answers, free

Test set: backend/data/testset/<id>.txt (the page or email text) + <id>.json (the answers, written by a person):
    {"title": "...", "source_ref": "...", "today": "2026-12-01",
     "events": [{"name_contains": "Hackathon", "registration_deadline": "2027-01-31", "fee_amount": 0,
                 "eligibility_status": "eligible"}]}
Only the fields you write are checked. Writing `null` means "the page doesn't say": Claude must leave it
empty too, otherwise it counts as an invented value (our most important rule).
`eligibility_status` is what plain-code eligibility says for REFERENCE_PROFILE about the extracted event.
`today` is fixed per page so "5 ธ.ค." always means the same year.
"""

import argparse
import json
import os
from collections import defaultdict
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import anthropic
from dotenv import load_dotenv

from src.eligibility import check_eligibility
from src.extract import DEFAULT_MODEL, extract_events
from src.models import Event, RawDocument, UserProfile

TESTSET = Path(__file__).resolve().parents[2] / "data" / "testset"
REPORT_DIR = Path(__file__).resolve().parents[3] / "metrics" / "accuracy"
REFERENCE_PROFILE = UserProfile(birth_year=2007, university="Mae Fah Luang University", level="undergraduate",
                                year_of_study=1, major="Software Engineering", nationality="Thai")
EVENT_FIELDS = ("registration_deadline", "event_start", "event_end", "fee_amount", "is_online", "activity_hours")


@dataclass
class Case:
    id: str
    doc: RawDocument
    today: date
    expected: list[dict]


def load_cases(folder: Path = TESTSET) -> list[Case]:
    cases = []
    for answers in sorted(folder.glob("*.json")):
        spec = json.loads(answers.read_text(encoding="utf-8"))
        text = answers.with_suffix(".txt").read_text(encoding="utf-8")
        doc = RawDocument(source_type=spec.get("source_type", "web"), source_ref=spec.get("source_ref", answers.stem),
                          title=spec.get("title"), text=text)
        cases.append(Case(answers.stem, doc, date.fromisoformat(spec["today"]), spec["events"]))
    return cases


def same(expected, got) -> bool:
    if expected is None or got is None:
        return expected is None and got is None
    if isinstance(expected, bool) or isinstance(got, bool):  # True is also 1 in Python: compare as yes/no
        return expected is got
    if isinstance(expected, (int, float)) and not isinstance(expected, bool):
        return isinstance(got, (int, float)) and abs(float(got) - float(expected)) < 0.01
    return str(got) == str(expected)


def score_case(case: Case, events: list[Event]) -> dict:
    """Compare one page's answers with what Claude extracted. Returns rows + counts."""
    rows, used = [], set()
    for want in case.expected:
        key = want["name_contains"].lower()
        match = next((i for i, e in enumerate(events) if i not in used and key in e.name.lower()), None)
        found = match is not None
        if found:
            used.add(match)
        event = events[match] if found else None
        for field, expected in want.items():
            if field == "name_contains":
                continue
            if not found:
                got = "(missed)"
            elif field == "eligibility_status":
                got = check_eligibility(event, REFERENCE_PROFILE, case.today).status
            else:
                got = getattr(event, field)
                got = got.isoformat() if isinstance(got, date) else got
            rows.append({"case": case.id, "event": want["name_contains"], "field": field, "expected": expected,
                         "got": got, "ok": found and same(expected, got),
                         "invented": found and expected is None and got is not None})
    return {"rows": rows, "expected_events": len(case.expected), "found": len(used), "extra": len(events) - len(used)}


def summarize(results: list[dict]) -> dict:
    by_field = defaultdict(lambda: [0, 0])
    for r in (row for res in results for row in res["rows"]):
        by_field[r["field"]][0] += r["ok"]
        by_field[r["field"]][1] += 1
    rows = [r for res in results for r in res["rows"]]
    expected = sum(r["expected_events"] for r in results)
    return {
        "pages": len(results),
        "events_found": f"{sum(r['found'] for r in results)}/{expected}",
        "extra_events": sum(r["extra"] for r in results),
        "fields_correct": f"{sum(r['ok'] for r in rows)}/{len(rows)}",
        "invented_values": sum(r["invented"] for r in rows),
        "by_field": {f: f"{ok}/{n}" for f, (ok, n) in sorted(by_field.items())},
    }


def write_report(saved: dict) -> Path:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    stem = REPORT_DIR / saved["date"]
    stem.with_suffix(".json").write_text(json.dumps(saved, ensure_ascii=False, indent=2), encoding="utf-8")
    s = saved["summary"]
    lines = [f"# Extraction accuracy ({saved['date']})", "", f"Model `{saved['model']}` · {s['pages']} pages", "",
             f"- Events found: **{s['events_found']}** (extra, not in answers: {s['extra_events']})",
             f"- Fields correct: **{s['fields_correct']}**",
             f"- Invented values (page didn't say, Claude filled it in): **{s['invented_values']}**", "",
             "| Field | Correct |", "|---|---|"]
    lines += [f"| {f} | {v} |" for f, v in s["by_field"].items()]
    wrong = [r for res in saved["results"] for r in res["rows"] if not r["ok"]]
    lines += ["", "## Wrong answers", "", "| Page | Event | Field | Expected | Got |", "|---|---|---|---|---|"]
    lines += [f"| {r['case']} | {r['event']} | {r['field']} | {r['expected']} | {r['got']} |" for r in wrong]
    if not wrong:
        lines.append("| – | – | – | – | – |")
    path = stem.with_suffix(".md")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path


def run(client=None, cases: list[Case] | None = None, model: str = "") -> dict:
    cases = cases if cases is not None else load_cases()
    results, extracted = [], {}
    for case in cases:
        out = extract_events(case.doc, client=client, today=case.today)
        extracted[case.id] = [e.model_dump(mode="json") for e in out.events]
        results.append(score_case(case, out.events))
        print(f"{case.id}: found {results[-1]['found']}/{results[-1]['expected_events']}")
    return {"date": date.today().isoformat(), "model": model, "extracted": extracted,
            "results": results, "summary": summarize(results)}


def regrade(json_path: Path) -> dict:
    """Score saved answers again with today's labels (e.g. after fixing a wrong label). No API calls."""
    saved = json.loads(json_path.read_text(encoding="utf-8"))
    cases = {c.id: c for c in load_cases()}
    results = [score_case(cases[cid], [Event.model_validate(e) for e in events])
               for cid, events in saved["extracted"].items() if cid in cases]
    saved.update(results=results, summary=summarize(results))
    return saved


def main():
    load_dotenv()
    parser = argparse.ArgumentParser(description="Score extraction against the hand-checked test set.")
    parser.add_argument("--regrade", metavar="JSON", help="Re-score a saved run (free, no API calls).")
    args = parser.parse_args()
    if args.regrade:
        saved = regrade(Path(args.regrade))
    else:
        saved = run(anthropic.Anthropic(), model=os.getenv("CLAUDE_MODEL") or DEFAULT_MODEL)
    path = write_report(saved)
    s = saved["summary"]
    print(f"events {s['events_found']} · fields {s['fields_correct']} · invented {s['invented_values']}")
    print(f"report: {path}")


if __name__ == "__main__":
    main()
