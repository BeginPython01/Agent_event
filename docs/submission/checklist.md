# Submission checklist

Target: submit **3 Jan**, hard deadline **9 Jan 22:59** (check both against the official YAI page).

## What to submit (verify against the official rules: not checked yet as of 4 Dec)
- [ ] Read the official YAI rules after registering; fix this list and the video length
- [ ] Demo video, horizontal ~2:00 (check official max), English voice-over + subtitles, YouTube Unlisted → `video-script.md`
- [ ] Vertical social clip with #YAISG + post link
- [ ] Teaser (planned 19 Dec)
- [ ] Project intro (English) → `project-intro.md`
- [ ] Process log ≥5 dated entries + reflection → `../process-log.md` (rewrite Claude drafts in your own words)
- [ ] AI tools disclosure (in intro + process log)
- [ ] Proof of student status
- [ ] Repo link (check README is up to date and no secrets in git history)

## Numbers to measure before recording
| Number | Command | Status |
|---|---|---|
| Trick test round 1 (plain vs Scout) | `python -m src.eval.trick_test --variant both` | done 1 Dec: 15/20 vs 19/20 → regrade for N03 fix |
| Trick test round 2 | `python -m src.eval.trick_test --round 2 --variant both` | [ ] |
| Extraction accuracy (~30 pages you label) | `python -m src.eval.accuracy` | [ ] |
| Live numbers (users, trust, filter rate, LLM skipped) | `python -m src.eval.metrics` | [ ] needs real users |
| Time saved (survey) | short form for testers | [ ] |

## Where each judging criterion shows up
| Criterion (weight) | Show it with |
|---|---|
| Creativity (30) | swipe deck home with Scout's one-line reason on each card, agent report on `/scout` ("what I did / waiting for you"), autonomy table + undo, caring-mom tone, LINE summary only on urgent days |
| Understanding & independent work (25) | process log with your own "what I learned", decisions in brief section 10, labels you wrote yourself, explaining why eligibility is plain code |
| Completeness (20) | live demo: web → events → eligibility → calendar draft → undo → chat → morning summary; deployed app link |
| Communication (20) | clear 2:30 video, English intro, simple diagram (pipeline in brief section 4) |
| Responsible AI (5) | says it's an AI, no passwords, never applies for you, null-not-guess, prompt-injection tests, PDPA delete-me, read-only Gmail |

## Before you press submit
- [ ] All `[brackets]` in the intro and script replaced with real numbers
- [ ] Video says which screens use example data
- [ ] Old API key rotated, Google client secret reset (from Nov to-dos)
- [ ] Deployed site works when logged in with a fresh Google account
