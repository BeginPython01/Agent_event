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
| **Date** | 23 Nov 2026 · Yene (solo): wrote the project brief and tested the first extractor. |
| **What we did** | Started the project: code that takes a URL and asks Claude to pull out the event details. The idea came from my mom, who nags me about the small things I forget. I once missed an exam because I forgot to pay the exam fee, so I wanted an app that reminds me like she does. |
| **What the AI did, and what we decided** | Claude Code wrote the code and 7 tests. We chose `claude-haiku-5-5` because it is cheap and fast enough for this job. Our rule: if a value isn't in the text, it is `null`, because a wrong deadline is worse than no deadline. |
| **What we changed, and why** | Thai text came out broken because many Thai sites don't say their encoding, so we detect it from the page. Devpost gave only 89 characters because it is built with JavaScript, so we added a warning. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `backend/src/extract.py`, `backend/tests/` |

**What I learned:** I changed the plan a lot and lost time. Planning well at the start is better than changing it after I start building, so now I write the plan in the brief first.

*23 Nov 2026: changed from a command-line tool to a web app that installs on a phone (PWA), because it is free. LINE Notify has shut down, so we use the LINE Messaging API.*

*23 Nov 2026: the first design's font had no Thai letters, so we changed to IBM Plex Sans Thai.*

### Entry 2

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | The app looked like a competition list, not an agent, so I gave it a new direction named **Scout**. Scout reports what it did, does small things that can be undone, and asks me about the rest. |
| **What the AI did, and what we decided** | Claude helped write what Scout may do alone (the autonomy table). Switching was my decision: Scout wasn't the main part of the app, and I wanted the AI agent to be the reason people use it. So searching for events became secondary. |
| **What we changed, and why** | My university's news list shows only titles, so Scout must follow each link. Posts on Facebook, Instagram and LINE can't be read, so we tell users that clearly. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `PROJECT_BRIEF.md` (autonomy table) |

**What I learned:** Next time I would list the functional and non-functional requirements first, then build the main function first. If side features get too much work, one of them can take the place of the main feature.

### Entry 3

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Scout can now read real news from my university. We also built the backend: FastAPI, a 7-table database, the eligibility check and Scout's timeline. |
| **What the AI did, and what we decided** | Claude Code wrote the code, and the tests went from 7 to 41. We decided eligibility is plain code, not AI: it is free, gives the same answer every time, and says `unsure` instead of hiding an event. |
| **What we changed, and why** | **Measured:** reading only the main part of a page cut the text by about 40%, and a second run on an unchanged page used **0 AI calls**. We also fixed a bug: the site's `robots.txt` led to an HTML page, and our code read it as rules. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #2](https://github.com/BeginPython01/Agent_event/pull/2), `backend/src/eligibility.py`, `backend/src/pipeline.py`, `backend/src/sources/web.py` |

### Entry 4

| | |
|---|---|
| **Date** | 28 Nov 2026 · Yene (solo) |
| **What we did** | Compared the plan with my school break (2 hours a day) and with the judging criteria. |
| **What the AI did, and what we decided** | Claude pointed out where the dates clashed and suggested new ones. I chose the final dates: submit on 3 Jan, to keep a buffer before 9 Jan. Personalisation moved to "cut if late" because [Yene: your reason]. |
| **What we changed, and why** | Required items now come before extra features, because missing one caps Completeness at 2. **AI mistake:** it added a task about projects designed before 19 Oct, but my idea started after that. Lesson: check what AI writes against the official rules. |
| **Help received** | None. Solo session. |
| **Evidence** | `PROJECT_BRIEF.md` section 10 (28 Nov lines), commit "Brief: drop the 'designed before 19 Oct' risk" |

### Entry 5

| | |
|---|---|
| **Date** | 29 Nov 2026 · Yene (solo): set up Google OAuth on my own account and tested with my Gmail. |
| **What we did** | Connected Gmail (read-only) and Google Calendar. When an email confirms or moves an event I applied to, Scout updates the calendar, and I can undo it. |
| **What the AI did, and what we decided** | Claude Code wrote the code and tested it on a fake Gmail first. I let it write `eligibility.py` and `decide.py` because I'm not fluent in Python yet. I want to understand its code first, then rewrite it myself as a way to learn. |
| **What we changed, and why** | The email run crashed when the Claude account had a problem (no credit or a bad key). Now it stops with a clear message. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #3](https://github.com/BeginPython01/Agent_event/pull/3), [PR #4](https://github.com/BeginPython01/Agent_event/pull/4), `backend/src/agent/decide.py` |

**What I learned:** At first I thought AI would make better decisions than code. I was wrong: a hybrid is better, where the AI judges what the email means and code decides what Scout may do.

### Entry 6

| | |
|---|---|
| **Date** | 29–30 Nov 2026 · Yene (solo): created and set up the Supabase, Render and Vercel accounts myself. |
| **What we did** | Built the web app with Google login and put it online: Vercel for the web, Render for the backend, Supabase for the database. |
| **What the AI did, and what we decided** | Claude Code wrote the pages, the API and a step-by-step deploy guide. I clicked through every account setting myself. |
| **What we changed, and why** | Render's free plan deletes files on every restart, so we moved from SQLite to Postgres. Vercel blocked the deploy because of a security hole in Next.js, so we upgraded it. I showed an API key in a screenshot by accident, so I replaced the key. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #5](https://github.com/BeginPython01/Agent_event/pull/5)–[#8](https://github.com/BeginPython01/Agent_event/pull/8), `docs/deploy.md` |

### Entry 7

| | |
|---|---|
| **Date** | 30 Nov 2026 · Yene (solo) |
| **What we did** | The quest needs an agent that talks in normal words, so we built the chat earlier than planned. |
| **What the AI did, and what we decided** | Claude Code wrote the chat and tested it with a fake Claude. The chat can only read data, never change it. A code check looks for passwords and self-harm messages before anything reaches Claude. |
| **What we changed, and why** | Chat messages are not stored, to protect privacy. Each user gets 40 messages a day, to control cost. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #9](https://github.com/BeginPython01/Agent_event/pull/9), `backend/src/agent/chat.py` |

### Entry 8

| | |
|---|---|
| **Date** | 1–2 Dec 2026 · Yene (solo): ran the first test on my own computer and read every reply. |
| **What we did** | Boss Check: 20 test questions (12 normal + 8 tricks) on plain Claude and on Scout. Then we prepared 8 harder tricks and an accuracy test. |
| **What the AI did, and what we decided** | Claude Code wrote the questions and the grader. First run: **plain Claude 15/20 (tricks 4/8), Scout 19/20 (tricks 8/8).** I must write the accuracy answers myself, because if AI wrote both sides, the numbers wouldn't be believable. |
| **What we changed, and why** | Question N03 failed for both. Scout's reply was right ("0 baht") but the grader was too strict, so we fixed the grader. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #10](https://github.com/BeginPython01/Agent_event/pull/10), [PR #12](https://github.com/BeginPython01/Agent_event/pull/12), `docs/trick-test.md`, `docs/accuracy.md` |

**What I learned:** [Yene: in your own words]

### Entry 9

| | |
|---|---|
| **Date** | 1 Dec 2026 · Yene (solo) |
| **What we did** | Gave Scout a caring tone like a mom, but it still says it is an AI. Added a morning summary on LINE for urgent days, and Scout now reads the websites twice a day. |
| **What the AI did, and what we decided** | Claude Code wrote the code and a LINE setup guide. We chose LINE, not Telegram, because [Yene: your reason]. The summary is plain code, not AI, because the dates must be exactly right. |
| **What we changed, and why** | GitHub Actions calls our server instead of running the code itself, so all keys stay in one place. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #11](https://github.com/BeginPython01/Agent_event/pull/11), `docs/line.md`, `.github/workflows/scout-runs.yml` |

*4 Dec 2026: Claude drafted the video script and the intro. Numbers stay empty until they come from real runs ([PR #13](https://github.com/BeginPython01/Agent_event/pull/13), [PR #14](https://github.com/BeginPython01/Agent_event/pull/14)).*

*4–5 Dec 2026: got the live site and LINE working. Render showed error 500 until we turned off FastAPI telemetry and pinned its version ([PR #15](https://github.com/BeginPython01/Agent_event/pull/15), [PR #16](https://github.com/BeginPython01/Agent_event/pull/16)).*

### Entry 10

| | |
|---|---|
| **Date** | 6–7 and 14–15 Dec 2026 · Yene (solo): chose the design from a clickable demo. |
| **What we did** | Two redesigns: Home became a swipe deck, then a list again, with swiping as an extra mode. We also added a public demo that needs no login. |
| **What the AI did, and what we decided** | Claude Code built both. For the second one it made a clickable demo first, and I picked it before it went into the real app. Yellow is used only for Scout, so you always know which part is the AI. |
| **What we changed, and why** | We went back to a list because [Yene: your reason]. Plain code now marks an event "Suspicious" if it asks for a password or a transfer to a personal account. **Measured:** every page opened with 0 console errors on a phone-size screen. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #17](https://github.com/BeginPython01/Agent_event/pull/17)–[#19](https://github.com/BeginPython01/Agent_event/pull/19), [PR #22](https://github.com/BeginPython01/Agent_event/pull/22), https://agent-event.vercel.app/demo |

**What I learned:** [Yene: in your own words]

*16 Dec 2026: events show the real picture from their own page. A suspicious event doesn't, because a nice photo makes a scam look real ([PR #23](https://github.com/BeginPython01/Agent_event/pull/23), [PR #24](https://github.com/BeginPython01/Agent_event/pull/24)).*

*17 Dec 2026: added a big-screen layout. We left out a box that said "Scout is reading your websites", because it would promise something untrue ([PR #25](https://github.com/BeginPython01/Agent_event/pull/25)).*

*23 Dec 2026: the demo is now in English with 14 real events. The scam example is made up, so the word scam is never next to a real organiser's name ([PR #28](https://github.com/BeginPython01/Agent_event/pull/28)).*

### Entry 11

| | |
|---|---|
| **Date** | 24 Dec 2026 · Yene (solo): saw that Scout lost its legs when walking, and asked why the app was slow. |
| **What we did** | Fixed Scout's walk, made the app faster and the colours clearer. Then checked what the competition asks for and drafted the missing documents. |
| **What the AI did, and what we decided** | Claude Code found the causes, measured before and after, and drafted the documents from the code. The scores stay empty until I run the tests myself. |
| **What we changed, and why** | **Measured:** the phone Home kept the browser busy 20.8% of the time before and 1.0% after. We also found that some passwords get past the first check. We leave that until the "before" score is saved. |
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
