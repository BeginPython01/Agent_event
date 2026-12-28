# Submission checklist

Checked against yai.sg (rules, FAQ, submission guide, challenge pack) on 24 Dec 2026.
**Still open:** YAI's guide says the "Minimum to qualify" list is in our full challenge, on the private team page. It isn't there, in the
challenge pack, or on any public page (checked again on 28 Dec: judging, rules, FAQ, the hand-in guide, the AI Agents page). Closest thing:
"What a finished project shows" on yai.sg/university/ai-agents, but YAI calls that a summary. **Decided on 28 Dec:** I don't ask YAI. I use that page, the "University" part of the Judging page and
the hand-in guide as my list, and do all of it. If YAI ever sends a list, theirs wins.

## Dates (Thai time)
| When | What |
|---|---|
| 27 Dec | ~~My target: Scout v2 is ready, no more new features~~ Done |
| Sat 2 Jan | Probe questions arrive by email. 22:59: last moment for team changes |
| Sun 3 Jan | My target: submit, with the red team done. If the testers can't come in time: send a first version, and add their results by 5 Jan |
| **Sat 9 Jan, 22:59** | **Deadline.** The form can be sent again until then, the last one counts. After that the project is frozen |
| 10–11 Jan | If the format has a problem YAI emails on 10 Jan. One fix, before 11 Jan 17:00 |
| Wed 13 Jan, 08:00 | Finalists get an email |
| 30–31 Jan | Finals: 10-minute talk + 3-minute Q&A |

## Required (one form, everything in English)
Form: https://tally.so/r/aO4D2W (YAI also emailed me my team's own link on 27 Dec). No public video or public code is needed.

- [ ] Form fields: team code, division, quest, email, tick box
- [ ] A link judges can open **without signing in** → https://agent-event.vercel.app/demo, or an unlisted video
- [ ] Project intro → `project-intro.md` (the 9 official parts, cut to about 400 words on 27 Dec; 3 `[ ]` left)
- [ ] Process log: Part A, at least 5 dated entries, C1, Part D → `../process-log.md`, handed in as `Scout-Process-Log.docx` (see below)
- [ ] Proof of student status: cover the ID number, add one English line (what it is, the institution, the year). Upload it only in the form, never to this repo

## Scout-Process-Log.docx (the official Word template)
On 28 Dec Claude copied `../process-log.md` into YAI's own template (https://yai.sg/kit/YAI-Process-Log-Template.docx).
The file stays on my computer only: **never commit it**, because it will hold my team code and age.
Boxes were left empty when our log has nothing for them. Fill them in my own words, don't guess.

**Part A: About our team**
- [ ] Team code (from the registration email)
- [ ] A2: tick what the YAI team did (e.g. Explained something)
- [ ] A1: the model for Claude (claude.ai), if I remember it
- [ ] After the red team: add the 3 testers in A2 (role, not name)

**Part B: Entries 1–11**
- [ ] In every entry, tick **Where the idea came from**
- [ ] In every entry, tick **What we did with it**
- [ ] Fill **What we expected to get**, **What we asked it or showed it** and **What it gave back** (empty in all 11)
- [ ] Fill **Something the AI got wrong, or that surprised us** (only Entries 2 and 11 have it)
- [ ] Read every box once more and change anything that isn't true for me

**Part B: Entry 12 (red team)**
- [ ] Fill the empty table after the red team is done

**Part D: Individual reflection**
- [ ] Section 1: team code and age
- [ ] Section 3 (What I did on my own): tick all 6 rows
- [ ] Section 4 (How I used AI): tick all 6 rows
- [ ] Section 5: skip (solo)

**Before uploading**
- [ ] Copy any change I make in `../process-log.md` into the Word file too (or the other way round), so both say the same
- [ ] No full names, school names or home addresses

## Asked for by the AI Agents quest (University)
| What | File | Still to do |
|---|---|---|
| One-page spec with a guardrail table | `spec.md` | Updated for v2. Check it again if the red team changes a rule |
| 20-case test plan, 8 tricks, plain model + 2 versions in one table | `test-plan.md` | Done (27 Dec). Run it again only if Scout's chat changes |
| Red team of 3 people outside the team | `red-team.md` | Guide and tables are ready, and Scout v2 runs on my computer with the real AI (28 Dec). Find 3 people and run it |
| Failure analysis | `failure-analysis.md` | v2 fixes and retests are in. Left: F5 (3 days of runs), F6 (real users), F7 (red team), and if I fix F11 |
| Agent Card and user card | `agent-card.html` | The 3 scores are in. Left: the red team result. The contact is my email: add it only to the PDF for the form, because this repo is public |

## Checked against the official pages on 27 Dec
Sources: yai.sg/judging, yai.sg/rules, yai.sg/university/ai-agents. In order of what it can cost.

- [ ] **Red team of 3 people.** The quest asks for it. Not done yet
- [ ] **"Minimum to qualify" list.** If one item is missing, Completeness (20%) can't go above 2. We use the public pages as the list (see the top)
- [x] **"Any real-world step waits for a person to approve it"** (AI Agents, University). Scout adds a calendar draft by itself, which is fine to explain: it is marked as a draft until the student confirms. Moving a **confirmed** event now waits for a yes (27 Dec)
- [ ] **"Don't use logos, brands, music or art that belong to someone else"** (rule 8). `/demo` shows other organisers' posters, only to show which event a card is, with a link to its page. The question to support@ycess.com is drafted (28 Dec), I still have to send it. If the answer is no, use our own drawings
- [ ] **"Twice a day"** in the spec and the Agent Card. The server often didn't wake up and GitHub started late (`failure-analysis.md` F5). cron-job.org starts the runs since 28 Dec. Check its history on 31 Dec: if runs still fail, change the words
- [ ] **"People beyond your circle rely on it, results in numbers."** No numbers from real users yet

## Optional
- [ ] Demo video, **2 minutes at most** → `video-script.md`. Worth making: `/demo` uses chat answers written in advance, so the video is how judges see the real AI without signing in
- [ ] Project files, up to 10 MB each (PDFs of the files above)
- [ ] Reach Bonus: a public post with #YAISG and #Scour, plus its link and a screenshot. Post a recording, never a link to the live chatbot

## The order that works
Step by step, in Thai: `how-to-test-th.md`

1. ~~Trick test on **v1**, before any fix.~~ Done 25–26 Dec.
2. ~~Fix the weak spots → **v2**, then run all 36 questions again.~~ Done 27 Dec.
3. Red team with 3 people, on **v2** (the branch), because v2 is what I hand in.
4. If a trick gets through: decide the fix in `failure-analysis.md`, try the same trick again, and run all 36 questions again.
5. Copy the red team numbers into `red-team.md`, `agent-card.html`, `project-intro.md` and the process log.
6. Merge v2 into `main`, so the live site is the version I hand in.

## Numbers to measure
| Number | Command (from `backend/`) | Status |
|---|---|---|
| Trick test, plain and v1 | `python -m src.eval.trick_test --variant both` | 25 Dec: 18/20 vs 20/20 (T06 corrected by hand), harder tricks 5/8 vs 8/8. Replies read |
| 8 weak spots, v1 | `python -m src.eval.trick_test --round 3 --variant scout` | 26 Dec: 3/8 (W04, W05, W06 passed) |
| Trick test, v2 (all 3 rounds) | `python -m src.eval.trick_test --variant scout`, then again with `--round 2` and `--round 3` | 27 Dec: 20/20, 8/8 and 8/8 (T06 and W06 corrected by hand) |
| Runs that started on time and worked | Execution history on cron-job.org | [ ] set up 28 Dec, look on 31 Dec |
| Extraction accuracy (~30 pages I label) | `python -m src.eval.accuracy` | [ ] 3 of ~30 pages labelled |
| Live numbers (users, trust, AI calls skipped) | `python -m src.eval.metrics` | [ ] needs real users |

## Before pressing submit
- [ ] No `[brackets]` and no "Note for Yene" left in any file
- [ ] No full names, school names or home addresses in the process log, intro or video
- [ ] Scout v2 is merged into `main`. The live site is still v1
- [x] The reports in `metrics/` are committed, so the numbers can be checked
- [ ] The demo link opens in a private window, on a phone too
- [ ] Old API key rotated, Google client secret reset (from the November to-dos)
