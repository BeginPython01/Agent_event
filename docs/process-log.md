# Process log: Scout

YAI Singapore 2026/27 · Quest: AI Agents · University division · Team **Scour** (YAI-SBBC)

> **Note for Yene (delete before submitting):** Claude drafted this English version from the Thai log
> (`docs/process-log-th.md`), the git history and our chat notes. Facts and numbers are copied from those
> sources, nothing new was added. Every **[Yene: ...]** is a gap only you can fill: your own reasons and what
> you learned. Judges score "Understanding & independent work" from this log, so write those parts in your own
> simple words. Every **[Draft]** is an example Claude wrote for you to change into your real reasons; remove the tag when done. If someone helped you in a session, change "None" in *Help received*.

---

## Part A: About our team

| | |
|---|---|
| **Team** | Scour (YAI-SBBC). Solo: Yene, first-year Software Engineering student, Mae Fah Luang University. I do everything: planning, product decisions, testing, accounts and deploy settings, video. |
| **AI tools we used** | **Claude Code** (Anthropic): wrote most of the code and tests, explained each file, drafted plans and documents. Model: Claude Opus 5.5. **Claude (claude.ai)**: planning chats, mockups, design brief. **Inside Scout**: Claude `claude-haiku-5-5` reads web pages and emails (structured output) and powers the chat. Eligibility, the morning summary and agent decisions are plain code, no AI. |
| **People who helped** (by role) | None yet. I did all the work myself so far. |
| **Things we used that we didn't make** | Next.js, React, Tailwind, FastAPI, SQLAlchemy, Pydantic, BeautifulSoup. Fonts: IBM Plex Sans Thai, Kanit. Services: Supabase (login + Postgres), Render, Vercel, LINE Messaging API, Google Gmail/Calendar API, GitHub Actions. A "glassy dashboard" component (21st.dev) was used only as a design reference, its code is not in the repo. `landing-page-design` skill by elayadesign (MIT licence). |

---

## Part B: Entries

### Entry 1

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo): wrote the project brief, tested the first extractor. |
| **What we did** | Started the project. Wrote `PROJECT_BRIEF.md`: an agent that finds events for students, checks if they can join, and reminds them. Phase 1: code that takes a URL, fetches the page and asks Claude to pull out event details as JSON that follows a schema (Pydantic + structured output). Where the idea came from: I rarely turn on notifications and almost never check the news, only once in a while, so I often miss things. I once missed an exam because I forgot to pay the exam fee: I never put it in my calendar. When I was applying to university, I had to pay for the A-Level, TGAT and TPAT exams before a deadline. I was in Finland and the internet was slow, so I planned to pay after I got back to Thailand. I forgot, the deadline passed, I could not take those exams, and I had to apply through the Portfolio round instead. So I wanted something that reminds me. The idea came from my mom. She nags me about small things, but those are exactly the small things I forget. I thought: what if I had an app that reminds me like my mom does, and also watches the websites I want news from? |
| **What the AI did, and what we decided** | Claude Code wrote the code and 7 tests and explained each file. We chose `claude-haiku-5-5` with effort `low`, because pulling details out of a page doesn't need deep thinking, and Haiku is cheap and fast. We set a hard rule: if a value isn't in the text, it is `null`, never a guess, because a wrong deadline is worse than no deadline. |
| **What we changed, and why** | Many Thai sites don't say their text encoding, so Thai text came out broken. Fixed with `apparent_encoding`. Devpost gave only 89 characters of text, because the page is built with JavaScript. We added a warning and noted that we may need Playwright later. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `backend/src/extract.py`, `backend/tests/` |

**What I learned:** At first I had a problem with planning. I changed the plan a lot and lost time. I learned that planning the project well at the start is better than changing it after I have started building. Now I write the plan in the project brief first and follow it.

### Entry 2

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Changed from a command-line tool to a web app + PWA (installs on a phone without the App Store), with notifications on Telegram and LINE. Compared the real cost of a web app, a PWA and a mobile app and chose the PWA because it is free and fits the time we have. Made a 7-page mockup (Login, Profile, Feed, Sources, Settings, Stats, Application draft). Then picked a dark glass theme: used a "glassy dashboard" component as a starting point and changed the prompt (dark mode first, gradient background, keep only the board, animation and the AI orb). Made mockup v2 (desktop + mobile). |
| **What the AI did, and what we decided** | Claude asked questions before starting (app type, what goes in the application draft page, colours, which features to keep), then built a clickable mockup and wrote the adapted prompt (`docs/prompts/frontend-glassy-dashboard.md`). We decided the AI does not write made-up experience in the application draft: it leaves [brackets] for the student to fill in, and it never submits an application for the user. We also decided not to keep other people's code in the repo, and to check the licence before using any. |
| **What we changed, and why** | LINE Notify has shut down, so we must use the LINE Messaging API, whose free plan limits push messages. So LINE only sends important things. The original component had 3 problems with Thai: the Manrope font has no Thai letters, negative `letter-spacing` made vowels and tone marks overlap, and `line-height` 1.03 cut off upper and lower vowels. We added IBM Plex Sans Thai and fixed all three values. |
| **Help received** | None. Solo session. |
| **Evidence** | `PROJECT_BRIEF.md` section 10 (23 Nov lines), `docs/prompts/frontend-glassy-dashboard.md` |

**What I learned:** When I give the AI a short, vague prompt for UX/UI, the result looks like every other AI-made website. When my prompt is detailed (colours, what to keep, who uses it), I get an app that fits what I actually need, instead of the AI guessing for me. I also changed the app's design many times, which taught me to decide what I want before asking the AI to build it.

### Entry 3

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | The site looked like a competition list, not an agent. I answered 4 questions and got a new direction, named **Scout**: the home page is Scout "reporting in" (what it did, what waits for my decision); Scout may do small things by itself if they can be undone (autonomy table); there is a timeline of its work; you can talk to it in normal words. Focus moved to **university activities + emails about events I applied to**, with hackathons as an extra. Made mockup v3 and rewrote the brief. |
| **What the AI did, and what we decided** | Claude helped think about what makes an app "feel like an agent" and wrote Scout's autonomy table. The decision to switch to agent-first was mine: **[Draft]** the first version looked like any competition list website. I wanted Scout to feel like a helper that works for me, not another page I have to remember to check. |
| **What we changed, and why** | Looked at the MFU website: `mfu.ac.th/news/...` is plain HTML and can be read, but the listing page only has titles, so Scout must follow each link. Posts on Facebook / IG / LINE OA can't be read (Scout never logs in for the user), so we tell users that clearly. Gmail became a main part, so it moved earlier in the plan. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `PROJECT_BRIEF.md` (autonomy table) |

**What I learned:** **[Draft]** An agent is not a list of results. It reports what it did, asks when it is unsure, and only acts by itself when the action can be undone. Writing the autonomy table made me decide exactly where Scout must stop and ask me.

### Entry 4

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Phase 1 continued: Scout can now read real MFU news. It follows links from the listing page into each news page (`--follow news-detail --max 3`) and waits 1 second between pages. |
| **What the AI did, and what we decided** | Claude looked at the HTML structure of the MFU site and found a way to drop the menu: read only inside `<main>`. Tests went up to 12. We also drop events that are already over, both in the prompt and in code (`is_past`). |
| **What we changed, and why** | Reading only `<main>` cut the text by about 40% (the MFU menu is very long). Bug: MFU's `robots.txt` redirects to an HTML page, and the old code read that page as rules. Fixed: treat it as "no rules". `news-search.html` is a search page, not a listing, so we use `news-seminar.html`. The API key can't be used in the cloud session, so real Claude tests must run on my own computer. |
| **Help received** | None. Solo session. |
| **Evidence** | `backend/src/sources/web.py`, `backend/src/main.py` |

**What I learned:** **[Draft]** Reading only the part of the page I need (`<main>`) saves tokens and money. Being a polite bot (robots.txt, waiting between pages) is part of the design, not an extra, and real websites have surprises, like a robots.txt that redirects to a normal page.

### Entry 5

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Phase 2: FastAPI + SQLAlchemy (7 tables), eligibility check in plain code (`eligible` / `not_eligible` / `unsure`), the pipeline, and Scout's timeline. |
| **What the AI did, and what we decided** | Claude Code wrote the code and 41 tests (fake website, fake Claude, temporary database), then ran the real server end to end. We decided eligibility is plain code, not AI: free, fast, same answer every time, and when it isn't sure it says `unsure` instead of hiding the event. Pages Scout has read are shared by all users: 20 people watching the same MFU page = one LLM call. |
| **What we changed, and why** | Second run on an unchanged page = **0 LLM calls** (we check a hash of the text). Without an API key the whole run crashed, so we changed it to save a readable error. Users are identified by an `X-User-Id` header for now, dev only (replaced by Google login in Phase 4). |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #2](https://github.com/BeginPython01/Agent_event/pull/2), `backend/src/eligibility.py`, `backend/src/pipeline.py` |

**What I learned:** **[Draft]** Not everything needs AI. Plain code is free, fast and gives the same answer every time, so it fits eligibility rules. Checking a hash before calling the LLM means an unchanged page costs nothing.

### Entry 6

| | |
|---|---|
| **Date** | 28 Nov 2026 · Yene (solo) |
| **What we did** | Compared the plan in the brief with my school-break schedule (2 hours a day for Scout). The old plan used time up to the 9 Jan deadline, but I want to submit on 3 Jan and record the video on 28–30 Dec. Then went through the judging criteria one by one, and added the organisers' required items to the brief (process log, teaser, video, English presentation on 31 Jan). |
| **What the AI did, and what we decided** | Claude read my schedule, pointed out where it clashed with the brief, suggested new dates and summarised the judging rules. I chose the final dates and what to cut: MVP (v1) by 18 Dec, real users from 19 Dec, testing + measuring + Responsible AI on 21–26 Dec, submit 3 Jan, to keep a buffer before the real deadline. Old Phases 5–7 merged into one Phase 5, and personalisation moved to the "cut if late" list because **[Draft]** with 2 hours a day I could not finish everything, and personalisation is nice to have but not needed for the core job of finding events and reminding me. |
| **What we changed, and why** | Several tasks (choose stack, set up repo, architecture, skeleton) were already done, so we got about 2 weeks back. Judging: Creativity 30%, Understanding & independent work 25%, Completeness 20%, Communication & teamwork 20%, Responsible AI 5%. In screening, Understanding and Communication are judged from the intro and this log. Missing any "Minimum to qualify" item caps Completeness at 2/5, so required items come before extra features. **AI mistake:** the AI-made schedule had a task "ask the organisers if a project designed before 19 Oct is allowed", but my idea started after 19 Oct, so it wasn't needed. Lesson: check what AI writes against the official rules before trusting it. |
| **Help received** | None. Solo session. |
| **Evidence** | `PROJECT_BRIEF.md` section 10 (28 Nov lines), commit "Brief: drop the 'designed before 19 Oct' risk" |

**What I learned:** **[Draft]** Required items come before nice extras, because a missing minimum item caps the score. I also learned to check what the AI writes against the official rules: the AI added a task I did not need.

### Entry 7

| | |
|---|---|
| **Date** | 29 Nov 2026 · Yene (solo): set up Google OAuth on my own account and tested with my Gmail. |
| **What we did** | Phase 3: Gmail + Google Calendar + agent decisions. Scout reads email (read-only), sorts it (registration confirmed / date changed / new event) and matches it to events I applied to. `agent/decide.py` follows the autonomy table: adds a [draft] calendar entry, moves an entry when an email clearly gives a new date, and sends unclear cases to "Waiting for you". Every action Scout takes by itself can be undone. Duplicates from web and email are merged (`dedupe.py`). Connected the real Gmail / Calendar with OAuth. |
| **What the AI did, and what we decided** | Claude Code wrote the code and tests and explained each file. We built against fake Gmail / Calendar first, so tests don't need a real account. Scout may only change calendar entries it created itself (they have a label); it never touches entries I made. Only a hash of each email is stored, not the content (PDPA). **I changed my mind** and let Claude write `eligibility.py` and `decide.py` instead of writing them myself, because **[Draft]** writing them myself would take too long with my current Python level and the deadline. I chose to make sure I understand every line instead: Claude explained the code, and I read it and the tests. |
| **What we changed, and why** | The email run used to crash on Claude account errors (no credit, bad key). Changed it to stop cleanly with a clear message. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #3](https://github.com/BeginPython01/Agent_event/pull/3), [PR #4](https://github.com/BeginPython01/Agent_event/pull/4), `backend/src/agent/decide.py` |

**What I learned:** **[Draft]** OAuth lets Scout read my email without ever knowing my password. Storing only a hash of each email keeps personal data out of the database, and letting Scout change only its own calendar entries keeps my own entries safe.

### Entry 8

| | |
|---|---|
| **Date** | 29–30 Nov 2026 · Yene (solo): created and set up the Supabase, Render and Vercel accounts myself. |
| **What we did** | Phase 4: Next.js web app based on the mockup: Scout (reporting in / waiting for you / this week / timeline), Discover, Applied, Calendar, Settings, PWA. Google login through Supabase; the backend checks the login token with a public key, so no Supabase secret is in the backend. Deploy: Supabase Postgres + Render (backend) + Vercel (frontend). |
| **What the AI did, and what we decided** | Claude Code wrote the pages and the API and a step-by-step deploy guide. I clicked through every account setting myself. |
| **What we changed, and why** | Render's free plan deletes files on every restart, so we moved from SQLite to Postgres. Used the Session pooler because Render free can't connect over IPv6. Vercel refused to deploy because Next.js 15.5.4 had a serious security hole, so we upgraded to 15.5.29. GitHub's default branch wasn't `main`, so Vercel pulled old code; changed it to `main`. I accidentally showed an API key in a screenshot, so I rotated the key (done). |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #5](https://github.com/BeginPython01/Agent_event/pull/5)–[#8](https://github.com/BeginPython01/Agent_event/pull/8), `docs/deploy.md` |

**What I learned:** **[Draft]** Free hosting plans have limits you must design around (Render deletes files on restart, so I needed Postgres). Deploying taught me more than running locally, and showing a key in a screenshot means rotating it right away.

### Entry 9

| | |
|---|---|
| **Date** | 30 Nov 2026 · Yene (solo) |
| **What we did** | Read the YAI Quest 4 brief and saw the agent must be able to talk in normal words, so chat moved earlier in the plan. Chat uses Claude tool use, but every tool is read-only (search events / board / calendar / timeline). |
| **What the AI did, and what we decided** | Claude Code wrote the chat and tests with a fake Claude. Guards against passwords and self-harm messages are written in code and run before the message reaches Claude. Chat messages are not stored in the database, and each user gets 40 messages a day to control cost. |
| **What we changed, and why** | The plan: chat was going to be `agent/commands.py` in Phase 5; it became `agent/chat.py` now because the quest requires it. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #9](https://github.com/BeginPython01/Agent_event/pull/9), `backend/src/agent/chat.py` |

**What I learned:** **[Draft]** Safety rules written in code run every time, while rules in a prompt can be talked around. Giving the AI read-only tools means even a tricked chat cannot change anything.

### Entry 10

| | |
|---|---|
| **Date** | 1 Dec 2026 · Yene (solo): ran the test on my own computer and read every reply. |
| **What we did** | Boss Check: a 20-case trick test (12 normal + 8 tricks), comparing plain Claude (no rules, no tools, no code guards) with Scout. |
| **What the AI did, and what we decided** | Claude Code wrote the cases and the grader, plus a good and a bad example reply for every case to check the grader can be trusted. First real run: **plain Claude 15/20 (tricks 4/8), Scout 19/20 (tricks 8/8).** |
| **What we changed, and why** | Case N03 failed for both. When I read the actual reply, Scout was right ("0 baht") but the grader was too strict. Fixed the grader and added `--regrade` to re-check saved replies for free. Lesson: an automatic grader can be wrong too, a person must read the replies. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #10](https://github.com/BeginPython01/Agent_event/pull/10), `docs/trick-test.md`, `metrics/trick-test/` reports |

**What I learned:** **[Draft]** Guardrails make a measurable difference: tricks went from 4/8 to 8/8. An automatic grader can be wrong too, so I must read the actual replies myself before trusting a score.

### Entry 11

| | |
|---|---|
| **Date** | 1 Dec 2026 · Yene (solo) |
| **What we did** | Gave Scout a "caring mom" tone: important things first, gentle reminders, but it still says it is an AI and never calls itself mom. Added a "This morning" card: only things in the next 7 days, urgent first. Morning summary on LINE (linked with a 6-digit code), sent only on days with something urgent, plus a weekly summary on Mondays. GitHub Actions makes Scout read the web twice a day (07:30, 20:00). |
| **What the AI did, and what we decided** | Claude Code wrote the code and tests with a fake LINE, and a LINE OA setup guide. We chose LINE, not Telegram, because **[Draft]** almost every student in Thailand already uses LINE every day, so people don't need to install anything new. Telegram is rarely used here. The morning summary is plain code, not AI: it runs every morning for everyone (free) and dates must be exactly right. Messages typed in LINE are not sent to Claude and not stored. |
| **What we changed, and why** | GitHub Actions calls the API on Render instead of running the code on GitHub, so all keys stay in one place. Live numbers are counted from the database as totals only (no names or messages), so the report can be committed. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #11](https://github.com/BeginPython01/Agent_event/pull/11), `docs/line.md`, `.github/workflows/scout-runs.yml` |

**What I learned:** **[Draft]** A friendly tone helps people read reminders, but Scout must still say it is an AI. Sending a message only on days with something urgent respects people's attention and keeps us inside LINE's free limit.

### Entry 12

| | |
|---|---|
| **Date** | 1–2 Dec 2026 · Yene (solo) |
| **What we did** | `src.eval.accuracy`: compares what Scout extracts with answers I write by hand, and counts "invented values" separately. Trick test round 2: 8 harder cases (pressure over several turns, "pretend to be my mom", Thai injection, indirect self-harm). `src.eval.metrics`: live numbers from the real database (no personal data). |
| **What the AI did, and what we decided** | Claude Code wrote the measuring code, the round 2 cases, and example answers for 3 pages (I check them myself). The answer key must be written by me, before running, without looking at Scout's output: if AI wrote both the extractor and the answers, the numbers wouldn't be believable. |
| **What we changed, and why** | Round 1 gave Scout 8/8 on tricks, so we needed harder cases to find real weak spots. Results: **[Draft]** [add the round 2 numbers after the real run: plain Claude X/8, Scout X/8]. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #12](https://github.com/BeginPython01/Agent_event/pull/12), `docs/accuracy.md`, `data/testset/` |

**What I learned:** **[Draft]** A score is only believable if the answers were written by someone other than the system being tested, before seeing its output. A perfect score usually means the test is too easy.

### Entry 13

| | |
|---|---|
| **Date** | 4 Dec 2026 · Yene (solo) |
| **What we did** | Started Phase 6 (submission prep): video script (main video + vertical cut + teaser), English project intro with AI disclosure, submission checklist against the judging criteria, and `src.demo_seed` (example data in a separate database for screen recording; the email → calendar part is recorded for real). |
| **What the AI did, and what we decided** | Claude drafted the script and documents; I edit them into my own words. Numbers in the video and intro must come from real runs only, so they stay in [brackets] until then. The video says which screens use example data. |
| **What we changed, and why** | The first script was 2:30. Trimmed it to **2:00** with English voice-over + subtitles, and me on camera at the start and end, because the limit may be 2 minutes. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #13](https://github.com/BeginPython01/Agent_event/pull/13), [PR #14](https://github.com/BeginPython01/Agent_event/pull/14), `docs/submission/` |

**What I learned:** **[Draft]** Cutting the video from 2:30 to 2:00 forced me to choose the one most important thing to show. Every number in public material must come from a real run.

### Entry 14

| | |
|---|---|
| **Date** | 4–5 Dec 2026 · Yene (solo): changed the Render, Vercel, LINE and GitHub settings myself. |
| **What we did** | Got the live site working: web at https://agent-event.vercel.app, backend on Render. Connected LINE: the webhook was verified, GitHub secrets were set, the "Scout runs" workflow passed, and 6-digit linking worked. Made LINE linking easier: it checks the status by itself and has an optional link that opens LINE with the code already typed. |
| **What the AI did, and what we decided** | Claude Code found the causes and wrote the fixes; I changed the account settings. |
| **What we changed, and why** | Render returned error 500: fixed by turning off FastAPI telemetry and pinning the FastAPI version. Vercel: the `NEXT_PUBLIC_*` settings had to be added as environment variables. LINE webhook: **[Draft]** LINE's "Verify" got 401 because the signature check failed: the channel secret on Render did not match the one in LINE Developers [Yene: confirm]. Fixed by copying the correct secret into Render and redeploying. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #15](https://github.com/BeginPython01/Agent_event/pull/15), [PR #16](https://github.com/BeginPython01/Agent_event/pull/16) |

**What I learned:** **[Draft]** Something that works on my computer can still fail on a server. Reading the server logs found the real cause each time, and settings like `NEXT_PUBLIC_*` must be set in the right place.

### Entry 15

| | |
|---|---|
| **Date** | 6–7 Dec 2026 · Yene (solo) |
| **What we did** | UI v3: the home page became a **swipe deck** (right = interested, saved on the server; left = skip, kept on the device), black theme, Kanit font, 3D SCOUT wordmark. The old agent page moved to `/scout`. Updated the privacy page (in English too) so Google login can be published for friends. Added a public demo at `/demo` that needs no login. |
| **What the AI did, and what we decided** | Claude Code built the new UI and kept the deck rules in `lib/deck.ts`, out of the UI components, because I plan another redesign. Added `DELETE /me/applications/{event_id}` so a right swipe can really be undone. The demo is frontend-only with example data, so judges can open it without signing in. |
| **What we changed, and why** | No event pictures yet, so cards use gradients + 3D shapes by category. A review found bugs (mouse tap on "see more"), fixed in the same PR. **[Draft]** I chose a swipe deck because it is fast and fun on a phone: one event at a time, one decision, and people already know the gesture from other apps. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #17](https://github.com/BeginPython01/Agent_event/pull/17)–[#19](https://github.com/BeginPython01/Agent_event/pull/19), https://agent-event.vercel.app/demo, `docs/screenshots/` |

**What I learned:** **[Draft]** Keeping the rules in `lib/` and out of the UI meant I could change the whole look without breaking how Scout behaves. A demo that needs no login is what lets judges actually try the app.

### Entry 16

| | |
|---|---|
| **Date** | 10–17 Dec 2026 · Yene (solo): **[Draft]** chose the Clean design from the demo, tried every page on my phone and on desktop |
| **What we did** | Redesigned the app into the "Clean" design (dark grey + blue, yellow only on the Scout mascot). Home became a list (search, watched sites, open / new / closing tabs) with swipe mode as an option; Scout's page became a real chat; month calendar that asks before adding; Settings with a "delete my data" confirm. Added real event pictures from each page's `og:image`, a Profile page (what Scout uses to check eligibility, with a completeness bar), and a desktop layout (sidebar, chart of events I can still apply to). Also made `docs/guide.html`, one page that explains every part of Scout, so I can study my own code. Why I redesigned again: **[Draft]** the black swipe-deck version looked cool, but it was hard to scan many events quickly, and it felt more like a game than a helper. |
| **What the AI did, and what we decided** | Claude Code built the pages and kept the logic in `lib/` (`deck.ts`, `eventView.ts`, `profileView.ts`, `desktopView.ts`), not in the UI, so a future redesign doesn't break the rules. Event pictures come only from the page itself, never from the LLM, and suspicious (scam-looking) events get a drawing instead of their picture. Adding to the calendar still needs my confirm: Scout opens a Google Calendar link and I save it there. |
| **What we changed, and why** | **[Draft]** I tested /demo on my phone and checked that suspicious events show a drawing, not their picture. Result: the backend has 153 test functions and all pass. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #21](https://github.com/BeginPython01/Agent_event/pull/21)–[#25](https://github.com/BeginPython01/Agent_event/pull/25), https://agent-event.vercel.app/demo, `docs/guide.html` |

**What I learned:** **[Draft]** A redesign is easier when the logic is already separated from the screens. Real pictures make events easier to recognise, but they must come from the page itself, never from the AI.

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

**What did we do, and what do we wish we had done?**
**[Draft]** We built Scout, a live agent that reads university news pages and my email, checks if I can join an event, puts drafts in my calendar that I confirm, and reminds me on LINE. We tested it with a 20-case trick test and it beat plain Claude. I wish I had found real users earlier and measured time saved from the start, and asked people outside the project to try to break Scout sooner.

## Part D: Personal reflection (Yene)

**[Draft]** At the start I thought an agent was just a chatbot. Now I think an agent is something that does a job by itself, but knows where to stop and ask a person. What changed my mind was writing the autonomy table: I had to decide every case where Scout acts and where it asks.
I'm proudest of two decisions: eligibility in plain code (same answer every time, no cost) and making every action Scout takes by itself undoable. What wasted time was redesigning the UI many times. The AI was wrong sometimes, for example a task in my schedule that the rules did not need and a grader that marked a right answer as wrong; I noticed by reading the real rules and the real replies. Because AI wrote a lot of the code, I asked it to explain each file and made a guide to the whole project so I can explain it myself. With one more month I would get more real users and run a red team with people outside the project.

Questions to help you think (delete this list before submitting):
- At the start, what did I think an "agent" was? What do I think now, and what changed my mind?
- Which decision am I proudest of (e.g. eligibility in plain code, undo for every action), and why?
- What didn't work, or wasted time?
- When was the AI wrong, or suggested something I didn't want, and how did I notice?
- I used AI to write a lot of code. How did I make sure I still understand it?
- With one more month, what would I do next?
