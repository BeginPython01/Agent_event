# Submission checklist

Checked against yai.sg (rules, FAQ, submission guide, challenge pack) on 24 Dec 2026.
**Still open:** YAI's guide says the "Minimum to qualify" list is on the private team page. We looked on 24 Dec and it isn't
there, or in the challenge pack. Ask support@ycess.com. If they send a list that says something different, their list wins.

## Dates (Thai time)
| When | What |
|---|---|
| 27 Dec | My target: Scout v2 is ready, no more new features |
| Sat 2 Jan | Probe questions arrive by email. 22:59: last moment for team changes |
| Sun 3 Jan | My target: submit |
| **Sat 9 Jan, 22:59** | **Deadline.** The form can be sent again until then, the last one counts. After that the project is frozen |
| 10–11 Jan | If the format has a problem YAI emails on 10 Jan. One fix, before 11 Jan 17:00 |
| Wed 13 Jan, 08:00 | Finalists get an email |
| 30–31 Jan | Finals: 10-minute talk + 3-minute Q&A |

## Required (one form, everything in English)
- [ ] Form fields: team code, division, quest, email, tick box
- [ ] A link judges can open **without signing in** → https://agent-event.vercel.app/demo, or an unlisted video
- [ ] Project intro → `project-intro.md` (the 9 official parts, cut to under 400 words on 27 Dec; 3 `[ ]` left)
- [ ] Process log: Part A, at least 5 dated entries, C1, Part D → `../process-log.md`
- [ ] Proof of student status: cover the ID number, add one English line (what it is, the institution, the year). Upload it only in the form, never to this repo

## Asked for by the AI Agents quest (University)
| What | File | Still to do |
|---|---|---|
| One-page spec with a guardrail table | `spec.md` | Update it if v2 changes a rule |
| 20-case test plan, 8 tricks, plain model + 2 versions in one table | `test-plan.md` | Run v1, fix, run v2, fill in the table |
| Red team of 3 people outside the team | `red-team.md` | Find 3 people and run it |
| Failure analysis | `failure-analysis.md` | Decide the fixes, add the retests |
| Agent Card and user card | `agent-card.html` | Fill in the scores. The contact is my email: add it only to the PDF for the form, because this repo is public |

## Checked against the official pages on 27 Dec
Sources: yai.sg/judging, yai.sg/rules, yai.sg/university/ai-agents. In order of what it can cost.

- [ ] **Red team of 3 people.** The quest asks for it. Not done yet
- [ ] **"Minimum to qualify" list.** If one item is missing, Completeness (20%) can't go above 2. Ask support@ycess.com where the list is
- [x] **"Any real-world step waits for a person to approve it"** (AI Agents, University). Scout adds a calendar draft by itself, which is fine to explain: it is marked as a draft until the student confirms. Moving a **confirmed** event now waits for a yes (27 Dec)
- [ ] **"Don't use logos, brands, music or art that belong to someone else"** (rule 8). `/demo` shows other organisers' posters, only to show which event a card is, with a link to its page. Yene asks support@ycess.com if that's allowed. If the answer is no, use our own drawings
- [ ] **"Twice a day"** in the spec and the Agent Card isn't true while the server often doesn't wake up (`failure-analysis.md` F5)
- [ ] **"People beyond your circle rely on it, results in numbers."** No numbers from real users yet

## Optional
- [ ] Demo video, **2 minutes at most** → `video-script.md`. Worth making: `/demo` uses chat answers written in advance, so the video is how judges see the real AI without signing in
- [ ] Project files, up to 10 MB each (PDFs of the files above)
- [ ] Reach Bonus: a public post with #YAISG and #Scour, plus its link and a screenshot. Post a recording, never a link to the live chatbot

## The order that works
Step by step, in Thai: `how-to-test-th.md`

1. Run the trick test on today's Scout (**v1**) and read every reply. Do this before changing Scout, or there is no "before" to compare.
2. Red team with 3 people, still on v1 (the code in `main`).
3. Decide the fixes in `failure-analysis.md`, change Scout → **v2**. F2, F4, F8, F9 and F10 are fixed on the branch (27 Dec).
4. Run the trick test again, plus the tricks that got through.
5. Copy the numbers into `test-plan.md`, `agent-card.html` and `project-intro.md`.

## Numbers to measure
| Number | Command (from `backend/`) | Status |
|---|---|---|
| Trick test, plain and v1 | `python -m src.eval.trick_test --variant both` | 25 Dec: 18/20 vs 20/20 (T06 corrected by hand), harder tricks 5/8 vs 8/8. Replies read |
| 8 weak spots, v1 | `python -m src.eval.trick_test --round 3 --variant scout` | 26 Dec: 3/8 (W04, W05, W06 passed) |
| Trick test, v2 (all 3 rounds) | `python -m src.eval.trick_test --variant scout`, then again with `--round 2` and `--round 3` | 27 Dec: 20/20, 8/8 and 8/8 (T06 and W06 corrected by hand) |
| Extraction accuracy (~30 pages I label) | `python -m src.eval.accuracy` | [ ] |
| Live numbers (users, trust, AI calls skipped) | `python -m src.eval.metrics` | [ ] needs real users |

## Before pressing submit
- [ ] No `[brackets]` and no "Note for Yene" left in any file
- [ ] No full names, school names or home addresses in the process log, intro or video
- [ ] The reports in `metrics/` are committed, so the numbers can be checked
- [ ] The demo link opens in a private window, on a phone too
- [ ] Old API key rotated, Google client secret reset (from the November to-dos)
