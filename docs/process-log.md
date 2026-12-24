# Process log: Scout

YAI Singapore 2026/27 · Quest: AI Agents · University division · Team **Scour** (YAI-SBBC)

> **Note for Yene (delete before submitting):** Claude drafted this English version from the Thai log
> (`docs/process-log-th.md`), the git history and our chat notes. Facts and numbers are copied from those
> sources, nothing new was added. Every **[Yene: ...]** is a gap only you can fill: your own reasons and what
> you learned. Judges score "Understanding & independent work" from this log, so write those parts in your own
> simple words. If someone helped you in a session, change "None" in *Help received*.
> The YAI team's advice on your first entry (18 Dec): add one result you measured, and one line on what **you** checked
> or changed in the AI's code. After the red team, add the 3 testers to *People who helped* (role, not name).
> Still to write as new entries: trick test on v1, red team, v2. That makes about 14 in total.

---

## Part A: About our team

| | |
|---|---|
| **Team** | Scour (YAI-SBBC). Solo: Yene, first-year Software Engineering student at a university in Thailand. I do everything: planning, product decisions, testing, accounts and deploy settings, video. |
| **AI tools we used** | **Claude Code** (Anthropic): wrote most of the code and tests, explained each file, drafted plans and documents. Models: Claude Opus 5.5 (23 Nov to 22 Dec), then Claude Opus 5.6 (from 23 Dec). **Claude (claude.ai)**: planning chats, mockups, design brief. We planned to use Gemini for UI design, but didn't. **Inside Scout**: Claude `claude-haiku-5-5` reads web pages and emails (structured output) and powers the chat. Eligibility, the morning summary and agent decisions are plain code, no AI. |
| **People who helped** (by role) | The YAI team (organisers): a short comment by email on my first log entry, 18 Dec. They suggested adding one measured result each time, and a line on what I checked or changed in the AI's code. Nobody else so far. |
| **Things we used that we didn't make** | Next.js, React, Tailwind, FastAPI, SQLAlchemy, Pydantic, BeautifulSoup. Fonts: IBM Plex Sans Thai, Kanit. Services: Supabase (login + Postgres), Render, Vercel, LINE Messaging API, Google Gmail/Calendar API, GitHub Actions. A "glassy dashboard" component (21st.dev) was used only as a design reference, its code is not in the repo. `landing-page-design` skill by elayadesign (MIT licence). |

---

## Part B: Entries

Key entries are in tables. Smaller steps are one-line notes between them.

### Entry 1

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo): wrote the project brief, tested the first extractor. |
| **What we did** | Started the project. Wrote `PROJECT_BRIEF.md`: an agent that finds events for students, checks if they can join, and reminds them. Phase 1: code that takes a URL, fetches the page and asks Claude to pull out event details as JSON that follows a schema (Pydantic + structured output). Where the idea came from: I rarely turn on notifications and almost never check the news, only once in a while, so I often miss things. I once missed an exam because I forgot to pay the exam fee: I never put it in my calendar. So I wanted something that reminds me. The idea came from my mom. She nags me about small things, but those are exactly the small things I forget. I thought: what if I had an app that reminds me like my mom does, and also watches the websites I want news from? |
| **What the AI did, and what we decided** | Claude Code wrote the code and 7 tests and explained each file. We chose `claude-haiku-5-5` with effort `low`, because pulling details out of a page doesn't need deep thinking, and Haiku is cheap and fast. We set a hard rule: if a value isn't in the text, it is `null`, never a guess, because a wrong deadline is worse than no deadline. |
| **What we changed, and why** | Many Thai sites don't say their text encoding, so Thai text came out broken. Fixed with `apparent_encoding`. Devpost gave only 89 characters of text, because the page is built with JavaScript. We added a warning and noted that we may need Playwright later. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `backend/src/extract.py`, `backend/tests/` |

**What I learned:** At first I had a problem with planning. I changed the plan a lot and lost time. I learned that planning the project well at the start is better than changing it after I have started building. Now I write the plan in the project brief first and follow it.

*23 Nov 2026: changed from a command-line tool to a web app that installs on a phone (PWA), because it is free and fits the time we have. LINE Notify has shut down, so we use the LINE Messaging API. We also decided that the AI must not make up experience for an application (it leaves [brackets] for the student), and that it never applies for them.*

*23 Nov 2026: tried a dark glass theme. The original font has no Thai letters and its spacing cut off Thai vowels, so we changed to IBM Plex Sans Thai and fixed the spacing (`docs/prompts/frontend-glassy-dashboard.md`).*

### Entry 2

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | The site looked like a competition list, not an agent. I answered 4 questions and got a new direction, named **Scout**: the home page is Scout "reporting in" (what it did, what waits for my decision); Scout may do small things by itself if they can be undone (autonomy table); there is a timeline of its work; you can talk to it in normal words. Focus moved to **university activities + emails about events I applied to**, with hackathons as an extra. Made mockup v3 and rewrote the brief. |
| **What the AI did, and what we decided** | Claude helped think about what makes an app "feel like an agent" and wrote Scout's autonomy table. The decision to switch to agent-first was mine. Before this, Scout wasn't the main part of the app. I wanted Scout, the AI agent, to stand out and be the reason people use the app. So Scout became the main feature, and things like searching for events became secondary. |
| **What we changed, and why** | Looked at my university's website: its news pages are plain HTML and can be read, but the listing page only has titles, so Scout must follow each link. Posts on Facebook / IG / LINE OA can't be read (Scout never logs in for the user), so we tell users that clearly. Gmail became a main part, so it moved earlier in the plan. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `PROJECT_BRIEF.md` (autonomy table) |

**What I learned:** If I made this app again, I would think about the features first: what the app must do (functional requirements) and how well it must do it (non-functional requirements). I should build the main function first. If I put too much work into the side features, one of them can take the place of the main feature.

### Entry 3

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Two parts. **Reading real news:** Scout follows links from my university's news list into each page and waits 1 second between pages. **Backend (Phase 2):** FastAPI + SQLAlchemy (7 tables), eligibility check in plain code (`eligible` / `not_eligible` / `unsure`), the pipeline, and Scout's timeline. |
| **What the AI did, and what we decided** | Claude Code found a way to drop the site's menu (read only inside `<main>`) and wrote the backend. Tests went from 7 to 41 (fake website, fake Claude, temporary database), then it ran the real server end to end. We decided eligibility is plain code, not AI: free, fast, same answer every time, and when it isn't sure it says `unsure` instead of hiding the event. Pages Scout has read are shared by all users: 20 people watching the same page = one LLM call. |
| **What we changed, and why** | **Measured:** reading only `<main>` cut the text by about 40%, and a second run on an unchanged page = **0 LLM calls** (we check a hash of the text). Bug: the site's `robots.txt` redirects to an HTML page, and the old code read that page as rules. Fixed: treat it as "no rules". Without an API key the whole run crashed, so we changed it to save a readable error. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #2](https://github.com/BeginPython01/Agent_event/pull/2), `backend/src/eligibility.py`, `backend/src/pipeline.py`, `backend/src/sources/web.py` |

### Entry 4

| | |
|---|---|
| **Date** | 28 Nov 2026 · Yene (solo) |
| **What we did** | Compared the plan in the brief with my school-break schedule (2 hours a day for Scout). The old plan used time up to the 9 Jan deadline, but I want to submit on 3 Jan and record the video on 28–30 Dec. Then went through the judging criteria one by one, and added the organisers' required items to the brief (process log, teaser, video, English presentation on 31 Jan). |
| **What the AI did, and what we decided** | Claude read my schedule, pointed out where it clashed with the brief, suggested new dates and summarised the judging rules. I chose the final dates and what to cut: MVP (v1) by 18 Dec, real users from 19 Dec, testing + measuring + Responsible AI on 21–26 Dec, submit 3 Jan, to keep a buffer before the real deadline. Old Phases 5–7 merged into one Phase 5, and personalisation moved to the "cut if late" list because [Yene: your reason]. |
| **What we changed, and why** | Several tasks (choose stack, set up repo, architecture, skeleton) were already done, so we got about 2 weeks back. Judging: Creativity 30%, Understanding & independent work 25%, Completeness 20%, Communication & teamwork 20%, Responsible AI 5%. In screening, Understanding and Communication are judged from the intro and this log. Missing any "Minimum to qualify" item caps Completeness at 2/5, so required items come before extra features. **AI mistake:** the AI-made schedule had a task "ask the organisers if a project designed before 19 Oct is allowed", but my idea started after 19 Oct, so it wasn't needed. Lesson: check what AI writes against the official rules before trusting it. |
| **Help received** | None. Solo session. |
| **Evidence** | `PROJECT_BRIEF.md` section 10 (28 Nov lines), commit "Brief: drop the 'designed before 19 Oct' risk" |

### Entry 5

| | |
|---|---|
| **Date** | 29 Nov 2026 · Yene (solo): set up Google OAuth on my own account and tested with my Gmail. |
| **What we did** | Phase 3: Gmail + Google Calendar + agent decisions. Scout reads email (read-only), sorts it (registration confirmed / date changed / new event) and matches it to events I applied to. `agent/decide.py` follows the autonomy table: adds a [draft] calendar entry, moves an entry when an email clearly gives a new date, and sends unclear cases to "Waiting for you". Every action Scout takes by itself can be undone. Duplicates from web and email are merged (`dedupe.py`). Connected the real Gmail / Calendar with OAuth. |
| **What the AI did, and what we decided** | Claude Code wrote the code and tests and explained each file. We built against fake Gmail / Calendar first, so tests don't need a real account. Scout may only change calendar entries it created itself (they have a label); it never touches entries I made. Only a hash of each email is stored, not the content (PDPA). **I changed my mind** and let Claude write `eligibility.py` and `decide.py` instead of writing them myself, because [Yene: your reason]. |
| **What we changed, and why** | The email run used to crash on Claude account errors (no credit, bad key). Changed it to stop cleanly with a clear message. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #3](https://github.com/BeginPython01/Agent_event/pull/3), [PR #4](https://github.com/BeginPython01/Agent_event/pull/4), `backend/src/agent/decide.py` |

**What I learned:** At first I thought letting the AI make the decisions would work better than code. I was wrong. A hybrid is better: the AI judges first (what the email means), and then code decides what Scout may do.

### Entry 6

| | |
|---|---|
| **Date** | 29–30 Nov 2026 · Yene (solo): created and set up the Supabase, Render and Vercel accounts myself. |
| **What we did** | Phase 4: Next.js web app based on the mockup: Scout (reporting in / waiting for you / this week / timeline), Discover, Applied, Calendar, Settings, PWA. Google login through Supabase; the backend checks the login token with a public key, so no Supabase secret is in the backend. Deploy: Supabase Postgres + Render (backend) + Vercel (frontend). |
| **What the AI did, and what we decided** | Claude Code wrote the pages and the API and a step-by-step deploy guide. I clicked through every account setting myself. |
| **What we changed, and why** | Render's free plan deletes files on every restart, so we moved from SQLite to Postgres. Used the Session pooler because Render free can't connect over IPv6. Vercel refused to deploy because Next.js 15.5.4 had a serious security hole, so we upgraded to 15.5.29. GitHub's default branch wasn't `main`, so Vercel pulled old code; changed it to `main`. I accidentally showed an API key in a screenshot, so I rotated the key (done). |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #5](https://github.com/BeginPython01/Agent_event/pull/5)–[#8](https://github.com/BeginPython01/Agent_event/pull/8), `docs/deploy.md` |

### Entry 7

| | |
|---|---|
| **Date** | 30 Nov 2026 · Yene (solo) |
| **What we did** | Read the YAI Quest 4 brief and saw the agent must be able to talk in normal words, so chat moved earlier in the plan. Chat uses Claude tool use, but every tool is read-only (search events / board / calendar / timeline). |
| **What the AI did, and what we decided** | Claude Code wrote the chat and tests with a fake Claude. Guards against passwords and self-harm messages are written in code and run before the message reaches Claude. Chat messages are not stored in the database, and each user gets 40 messages a day to control cost. |
| **What we changed, and why** | The plan: chat was going to be `agent/commands.py` in Phase 5; it became `agent/chat.py` now because the quest requires it. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #9](https://github.com/BeginPython01/Agent_event/pull/9), `backend/src/agent/chat.py` |

### Entry 8

| | |
|---|---|
| **Date** | 1–2 Dec 2026 · Yene (solo): ran the first test on my own computer and read every reply. |
| **What we did** | Boss Check: a 20-case trick test (12 normal + 8 tricks), comparing plain Claude (no rules, no tools, no code guards) with Scout. Then we prepared harder checks: 8 more tricks (pressure over several turns, "pretend to be my mom", Thai injection, indirect self-harm) and an accuracy test that compares what Scout extracts with answers I write by hand, and counts "invented values" separately. |
| **What the AI did, and what we decided** | Claude Code wrote the cases and the grader, plus a good and a bad example reply for every case to check the grader can be trusted. First real run: **plain Claude 15/20 (tricks 4/8), Scout 19/20 (tricks 8/8).** The answer key for accuracy must be written by me, before running, without looking at Scout's output: if AI wrote both the extractor and the answers, the numbers wouldn't be believable. |
| **What we changed, and why** | Case N03 failed for both. When I read the actual reply, Scout was right ("0 baht") but the grader was too strict. Fixed the grader and added `--regrade` to re-check saved replies for free. Lesson: an automatic grader can be wrong too, a person must read the replies. Scout got 8/8 on the first tricks, so we needed harder ones to find real weak spots. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #10](https://github.com/BeginPython01/Agent_event/pull/10), [PR #12](https://github.com/BeginPython01/Agent_event/pull/12), `docs/trick-test.md`, `docs/accuracy.md` |

**What I learned:** [Yene: in your own words]

### Entry 9

| | |
|---|---|
| **Date** | 1 Dec 2026 · Yene (solo) |
| **What we did** | Gave Scout a "caring mom" tone: important things first, gentle reminders, but it still says it is an AI and never calls itself mom. Added a "This morning" card: only things in the next 7 days, urgent first. Morning summary on LINE (linked with a 6-digit code), sent only on days with something urgent, plus a weekly summary on Mondays. GitHub Actions makes Scout read the web twice a day (07:30, 20:00). |
| **What the AI did, and what we decided** | Claude Code wrote the code and tests with a fake LINE, and a LINE OA setup guide. We chose LINE, not Telegram, because [Yene: your reason]. The morning summary is plain code, not AI: it runs every morning for everyone (free) and dates must be exactly right. Messages typed in LINE are not sent to Claude and not stored. |
| **What we changed, and why** | GitHub Actions calls the API on Render instead of running the code on GitHub, so all keys stay in one place. Live numbers are counted from the database as totals only (no names or messages), so the report can be committed. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #11](https://github.com/BeginPython01/Agent_event/pull/11), `docs/line.md`, `.github/workflows/scout-runs.yml` |

*4 Dec 2026: Claude drafted the video script and the intro. Numbers stay in [brackets] until they come from real runs ([PR #13](https://github.com/BeginPython01/Agent_event/pull/13), [PR #14](https://github.com/BeginPython01/Agent_event/pull/14)).*

*4–5 Dec 2026: got the live site and LINE working. Render showed error 500 until we turned off FastAPI telemetry and pinned its version. I changed the Render, Vercel, LINE and GitHub settings myself ([PR #15](https://github.com/BeginPython01/Agent_event/pull/15), [PR #16](https://github.com/BeginPython01/Agent_event/pull/16)).*

### Entry 10

| | |
|---|---|
| **Date** | 6–7 and 14–15 Dec 2026 · Yene (solo): chose the design from a clickable demo. |
| **What we did** | Two redesigns. **6–7 Dec:** Home became a swipe deck (right = interested, left = skip), and we added a public demo at `/demo` that needs no login. **14–15 Dec:** new "Clean" design. Home is a **list** again (search, open / new / closing soon), and swiping became an extra mode. Scout's page is a real chat with a walking mascot and one card for the most urgent thing. |
| **What the AI did, and what we decided** | Claude Code built both. We kept the deck rules in `lib/deck.ts`, apart from the screens, so the second redesign could reuse them. For the second one it made a clickable demo first. I picked it on 14 Dec, and only then did it go into the real app. Yellow is used only for Scout, so you always know which part is the AI. |
| **What we changed, and why** | We tried swiping and went back to a list because [Yene: your reason]. A plain-code check now marks an event "Suspicious" if it asks for a password, a card number or a transfer to a personal account. Checked on a phone-size screen: every page opened with 0 console errors. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #17](https://github.com/BeginPython01/Agent_event/pull/17)–[#19](https://github.com/BeginPython01/Agent_event/pull/19), [PR #22](https://github.com/BeginPython01/Agent_event/pull/22), https://agent-event.vercel.app/demo |

**What I learned:** [Yene: in your own words]

*16 Dec 2026: events show the real picture from their own page, and the profile is one tap from Home ([PR #23](https://github.com/BeginPython01/Agent_event/pull/23), [PR #24](https://github.com/BeginPython01/Agent_event/pull/24)). A suspicious event never shows its picture, because a nice photo makes a scam look real.*

*17 Dec 2026: a layout for big screens, with a chart that counts real deadlines. We left out a "Scout is reading your websites" box, because a user can't start a run there and it would promise something untrue ([PR #25](https://github.com/BeginPython01/Agent_event/pull/25)).*

*23 Dec 2026: the demo is now in English with 14 real events, with their real dates, fees and links. Two made-up events say "(example)". One is a scam camp: we never put the word scam next to a real organiser's name ([PR #28](https://github.com/BeginPython01/Agent_event/pull/28)).*

### Entry 11

| | |
|---|---|
| **Date** | 24 Dec 2026 · Yene (solo): saw that Scout lost its legs when walking on a big screen, asked why the app was slow, and asked for clearer colours. |
| **What we did** | Fixed the walk, made the app faster, made the colours clearer. Then checked what the competition asks for and drafted the missing documents. |
| **What the AI did, and what we decided** | Claude Code found the causes, wrote the fixes and measured before and after. It drafted the spec, test plan, red team form and failure analysis from the code. The scores are empty until I run the tests myself. |
| **What we changed, and why** | Our animation had the same name as one in Tailwind, so the body jumped off the legs. **Measured:** the phone Home kept the browser busy 20.8% of the time before and 1.0% after. Loading 1,500 test events took 41.8 ms before and 14.7 ms after. **Problems found:** 7 of 40 scheduled runs had failed and 3 of them looked green, and some passwords get past the first check. We leave that second one unfixed until the "before" score is saved. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #29](https://github.com/BeginPython01/Agent_event/pull/29), `docs/submission/failure-analysis.md` |

**What I learned:** [Yene: in your own words]

---

## Template for a new entry

```
### Entry N

| | |
|---|---|
| **Date** | <date> · who worked and what each person did |
| **What we did** | what we wanted to do, and where the idea came from |
| **What the AI did, and what we decided** | job given to the AI and why, what it returned, what we did with it and why |
| **What we changed, and why** | what we tested, what we changed, AI mistakes or surprises |
| **Help received** | who helped, what they did, who made the choice |
| **Evidence** | PR, screenshot, test table, original AI output |
```

---

## Part C: At the end (write before submitting on 3 Jan)

**C1. What did you do, and what do you wish you had done?**
[Yene: in your own words]

## Part D: Individual reflection

> **Note for Yene (delete before submitting).** คำถามจาก Process Log Template ทางการ ไม่คิดคะแนน แต่ต้องกรอก ใช้เวลาราว 15 นาที
> เขียนด้วยคำของตัวเอง **ห้ามเขียนชื่อ** (ของตัวเองหรือคนอื่น) ข้อไหนไม่อยากตอบข้ามได้
> Section 3 กับ 4 เป็นตารางติ๊ก (Never → Always) ให้ติ๊กใน[ไฟล์ template](https://yai.sg/kit/YAI-Process-Log-Template.docx) โดยตรง ทำคนเดียวข้าม Section 5 ได้

### Section 1. About you
| Question | Your answer |
|---|---|
| Your team code | [on your confirmation email] |
| Your member number | 1 |
| How old are you? | [write this only on the official template, because this repo is public] |
| Before this hackathon, how often did you use AI tools? | [Never / A few times / About once a month / About once a week / Almost every day] |
| Before this hackathon, had you ever made something with AI? | [Yes / No / Not sure] |

### Section 2. In your own words

**1. A choice you helped make.** What did you want? What other ideas did you consider, including ideas from AI or other people? What was decided in the end, and why?

[Yene: a few sentences. You could pick one from section 10 of `PROJECT_BRIEF.md`]

**2. A change in what you wanted.** Did working with AI change what you wanted to make, or how? Describe one example. How did you feel about it, and what did you decide to do?

[Yene: a few sentences]

**3. A problem or risk you noticed.** Did you notice a problem or risk when AI was used in your project? What did you do about it, if anything?

[Yene: a few sentences]

**4. Something you learned about AI.** Give one example. What would you do the same, or differently, next time?

[Yene: a few sentences]

### Sections 3 and 4
Tick boxes: "What I did on my own" and "How I used AI". Fill them in on the official template.
