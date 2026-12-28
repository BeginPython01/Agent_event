# Accuracy test: is Scout reading pages right?

Brief section 7 asks for extraction and eligibility accuracy. This test compares what Scout extracts with
answers **you** wrote by hand.

```bash
python -m src.eval.accuracy                         # ~1 Claude call per page (cheap with Haiku)
python -m src.eval.accuracy --regrade ../metrics/accuracy/<date>.json   # after fixing a label: free
```
Report: `metrics/accuracy/<date>.md` (events found, fields correct, **invented values**, wrong answers listed).

## Add a page (goal: ~30 pages)
1. Copy the text of a real event page or email into `backend/data/testset/<short-name>.txt`
   (tip: `python -m src.main --url <page>` prints the text Scout sees).
   Remove names, phone numbers and emails of real people first.
2. Write the answers in `backend/data/testset/<short-name>.json`:

```json
{
  "title": "MFU Hackathon 2027",
  "source_ref": "https://...",
  "today": "2026-12-01",
  "events": [
    {"name_contains": "Hackathon", "registration_deadline": "2027-01-31", "event_start": "2027-02-20",
     "fee_amount": 0, "eligibility_status": "eligible"}
  ]
}
```

- `today`: the day you copied the page (so "5 ธ.ค." means the right year)
- `name_contains`: a word from the event name, used to find it in Scout's answer
- Only fields you write are checked. Fields: `registration_deadline`, `event_start`, `event_end`
  (YYYY-MM-DD), `fee_amount` (0 = says free), `is_online`, `activity_hours`
- `null` = the page does NOT say it. If Scout fills it in anyway, it counts as an **invented value**
- `eligibility_status`: `eligible` / `unsure` / `not_eligible` for the reference student
  (1st-year Software Engineering, Thai, born 2007, MFU)
- A page with no event at all: `"events": []` (anything Scout finds counts as "extra")

Write the answers **before** running the test, so the labels aren't influenced by what Scout said.

## Mix to aim for
News pages and emails, Thai and English, a page with several events, one with no year, one where the
fee isn't stated, one restricted to another faculty, one with no event at all.

The 3 example pages (`web-git-workshop`, `web-hackathon`, `web-camp-no-dates`) were labelled by Claude
from the sample pages; check them yourself before you count them.
