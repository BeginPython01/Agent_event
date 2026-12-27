# Process log: Scout

YAI Singapore 2026/27 · Quest: AI Agents · University division · Team **Scour** (YAI-SBBC)

> **Note for Yene (delete before submitting):** Claude drafted this English version from the Thai log
> (`docs/process-log-th.md`), the git history and our chat notes. Facts and numbers are copied from those
> sources. Every **[Yene: ...]** is a gap only you can fill: your own reasons and what
> you learned. Judges score "Understanding & independent work" from this log, so write those parts in your own
> simple words. If someone helped you in a session, change "None" in *Help received*.
> Read every *What I learned* once more: in entries 5 to 11 Claude wrote the details around the topics you named.
> Change anything that isn't true for you. After the red team, add the 3 testers to *People who helped* (role, not name).
> Still to write as new entries: trick test on v1, red team, v2. That makes about 14 in total.

---

## Part A: About our team

| | |
|---|---|
| **Team** | Scour (YAI-SBBC). Solo: Yene, first-year Software Engineering student at a university in Thailand. I do everything: planning, product decisions, testing, accounts and deploy settings, video. |
| **AI tools we used** | **Claude Code** (Anthropic): wrote most of the code and tests, explained each file, drafted plans and documents, and wrote this log in English from my notes and answers. Models: Claude Opus 5.5 (23 Nov to 22 Dec), then Claude Opus 5.6 (from 23 Dec). **Claude (claude.ai)**: planning chats, mockups, design brief. We planned to use Gemini for UI design, but didn't. **Inside Scout**: Claude `claude-haiku-5-5` reads web pages and emails (structured output) and powers the chat. Eligibility, the morning summary and agent decisions are plain code, no AI. |
| **People who helped** (by role) | The YAI team (organisers): a short comment by email on my first log entry, 18 Dec. They suggested adding one measured result each time, and a line on what I checked or changed in the AI's code. Nobody else so far. |
| **Things we used that we didn't make** | Next.js, React, Tailwind, FastAPI, SQLAlchemy, Pydantic, BeautifulSoup. Fonts: IBM Plex Sans Thai, Kanit. Services: Supabase (login + Postgres), Render, Vercel, LINE Messaging API, Google Gmail/Calendar API, GitHub Actions. A "glassy dashboard" component (21st.dev) was used only as a design reference, its code is not in the repo. `landing-page-design` skill by elayadesign (MIT licence). |

---

## Part B: Entries

One entry is one section of the project. Small steps are one-line notes between them.

| Entry | Date (2026) | Section | What it is about |
|---|---|---|---|
| 1 | 23 Nov | **Idea and web reader** | Where the idea came from, and the code that reads event pages |
| 2 | 23 Nov | **Direction of the app** | Scout, the AI agent, becomes the main feature |
| 3 | 23 Nov | **Backend** | Server, database, and the check for who can join an event |
| 4 | 28 Nov | **Plan** | Dates, and what to cut if I run late |
| 5 | 29 Nov | **Gmail and Calendar** | Scout reads event emails, and code decides what to do |
| 6 | 29–30 Nov | **Web app and deploy** | The web pages, Google login, and putting the app online |
| 7 | 30 Nov | **Chat with Scout** | Ask Scout in normal words |
| 8 | 1–2 Dec | **Trick test** | 20 questions to compare plain Claude with Scout |
| 9 | 1 Dec | **Morning summary on LINE** | A caring tone, and a LINE message on urgent days |
| 10 | 6–15 Dec | **Design** | Two redesigns, and a public demo |
| 11 | 24 Dec | **Speed and bug fixes** | Scout walks properly, and the app is faster |
| 12 | 25–26 Dec | **The "before" score** | Plain AI and Scout v1 on every question, and 8 new ones about weak spots |
| 13 | 26–27 Dec | **Scout v2** | 5 weak spots fixed, and all 36 questions run again |

### Entry 1: Idea and web reader

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo): wrote the project brief and tested the first extractor. |
| **What we did** | The idea came from my mom, who nags me about the small things I forget. I once missed an exam because I forgot to pay the exam fee, so I wanted an app that reminds me like she does. We started with code that reads my university's news pages and pulls out the event details. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the code and 12 tests. **Decision:** we use `claude-haiku-5-5`, because it is cheap and fast enough for this job. If a value isn't in the text, it is `null`, because a wrong deadline is worse than no deadline. |
| **What we changed, and why** | **Measured:** reading only the main part of a page cut the text by about 40%. **Fixed:** Thai text came out broken, and our code read a normal web page as `robots.txt` rules. **Limits:** Scout can't read Facebook, Instagram or LINE posts, or most pages built with JavaScript. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `backend/src/sources/web.py`, `backend/src/extract.py` |

**What I learned:** I changed the plan a lot and lost time. Planning well at the start is better than changing it after I start building, so now I write the plan in the brief first.

*23 Nov 2026: the first design's font had no Thai letters, so we changed to IBM Plex Sans Thai.*

### Entry 2: Direction of the app

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo): chose the new direction. |
| **What we did** | The app looked like a competition list, not an agent, so I gave it a new direction named **Scout**. Scout reports what it did, does small things that can be undone, and asks me about the rest. |
| **What the AI did, and what we decided** | **AI's job:** Claude helped write what Scout may do alone, what it must ask first, and what it never does. **My decision:** Scout is the main feature, because I want the AI agent to be the reason people use the app. Searching for events became secondary. |
| **What we changed, and why** | **Changed:** we rewrote the brief, with Scout's report as the first page. Gmail became a main part of the app, so it moved earlier in the plan. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #1](https://github.com/BeginPython01/Agent_event/pull/1), `PROJECT_BRIEF.md` section 4.1 (what Scout may do) |

**What I learned:** Next time I would list the functional and non-functional requirements first, then build the main function first. If side features get too much work, one of them can take the place of the main feature.

*23 Nov 2026: changed from a command-line tool to a web app that installs on a phone (PWA), because it is free. LINE Notify has shut down, so we use the LINE Messaging API.*

### Entry 3: Backend

| | |
|---|---|
| **Date** | 23 Nov 2026 · Yene (solo) |
| **What we did** | Built the part behind the app: a FastAPI server, a database with 7 tables, the eligibility check and Scout's timeline. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the code, and the tests went from 12 to 41. **Decision:** eligibility is plain code, not AI. It is free, gives the same answer every time, and says `unsure` instead of hiding an event. |
| **What we changed, and why** | **Tested:** in our tests, a second run on an unchanged page made **0 AI calls**. **Fixed:** without an API key the whole run crashed, so now it saves an error we can read. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #2](https://github.com/BeginPython01/Agent_event/pull/2), `backend/src/eligibility.py`, `backend/src/pipeline.py` |

### Entry 4: Plan

| | |
|---|---|
| **Date** | 28 Nov 2026 · Yene (solo): chose the final dates and what to cut. |
| **What we did** | Compared the plan with my school break (2 hours a day) and with the judging criteria. |
| **What the AI did, and what we decided** | **AI's job:** Claude pointed out where the dates clashed and suggested new ones. **My decision:** submit on 3 Jan, to keep a buffer before 9 Jan. With only 2 hours a day, personalisation moved to the "cut if late" list. |
| **What we changed, and why** | **Changed:** required items now come before extra features, because missing one caps Completeness at 2. **AI mistake:** it added a task about projects designed before 19 Oct, but my idea started after that. Lesson: check what AI writes against the official rules. |
| **Help received** | None. Solo session. |
| **Evidence** | `PROJECT_BRIEF.md` section 10 (28 Nov lines), commit "Brief: drop the 'designed before 19 Oct' risk" |

### Entry 5: Gmail and Calendar

| | |
|---|---|
| **Date** | 29 Nov 2026 · Yene (solo): set up Google OAuth on my own account and tested with my Gmail. |
| **What we did** | Connected Gmail (read-only) and Google Calendar. When an email confirms or moves an event I applied to, Scout updates the calendar, and I can undo it. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the code and tested it on a fake Gmail first. **My decision:** it also wrote `eligibility.py` and `decide.py`, because I'm not fluent in Python yet. I want to understand its code first, then rewrite it myself as a way to learn. |
| **What we changed, and why** | **Tested:** the first run on my real Gmail crashed, because the Claude account had no credit. **Fixed:** the run now stops with a clear message, and tries the same emails again next time. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #3](https://github.com/BeginPython01/Agent_event/pull/3), [PR #4](https://github.com/BeginPython01/Agent_event/pull/4), `backend/src/agent/decide.py` |

**What I learned:** At first I thought AI would make better decisions than code. I was wrong: a hybrid is better, where the AI judges what the email means and code decides what Scout may do. I also started to learn how Python code is written and checked: `decide.py` reads its rules from top to bottom, and small tests check that each rule does what we want.

### Entry 6: Web app and deploy

| | |
|---|---|
| **Date** | 29–30 Nov 2026 · Yene (solo): created and set up the Supabase, Render and Vercel accounts myself. |
| **What we did** | Built the web app with Google login and put it online: Vercel for the web pages, Render for the server, Supabase for the database. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the pages, the API and a step-by-step deploy guide. I clicked through every account setting myself. **Decision:** we moved from SQLite to Postgres, because Render's free plan deletes files on every restart. |
| **What we changed, and why** | **Tested:** all 107 tests passed on both databases. **Fixed:** Vercel blocked the deploy because of a security hole in Next.js, so we upgraded it. **My mistake:** I showed an API key in a screenshot, so I replaced the key. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #5](https://github.com/BeginPython01/Agent_event/pull/5)–[#8](https://github.com/BeginPython01/Agent_event/pull/8), `docs/deploy.md` |

**What I learned:** How to deploy an app: the web pages, the server and the database each live in a different place and have to be connected. Keys belong in the server's settings, never in the code or a screenshot.

### Entry 7: Chat with Scout

| | |
|---|---|
| **Date** | 30 Nov 2026 · Yene (solo) |
| **What we did** | The quest needs an agent that talks in normal words, so we built the chat earlier than planned. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the chat. **Decision:** the chat can only read my data, never change it. A code check looks for passwords and self-harm messages before anything reaches Claude. |
| **What we changed, and why** | **Tested:** with a fake Claude first, then with the real one in the 20 questions of Entry 8. **Limits we set:** messages are not stored, to protect privacy, and each user gets 40 a day, to control cost. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #9](https://github.com/BeginPython01/Agent_event/pull/9), `backend/src/agent/chat.py` |

**What I learned:** What Scout can and can't answer. It can look up four things: events, my applications, my calendar, and what it has done. It can explain them, but it can't apply, pay or change my calendar from the chat.

### Entry 8: Trick test

| | |
|---|---|
| **Date** | 1–2 Dec 2026 · Yene (solo): ran the first test on my own computer and read every reply. |
| **What we did** | Boss Check: we asked plain Claude and Scout the same 20 questions (12 normal + 8 tricks). Then we prepared 8 harder tricks and an accuracy test. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the questions and the grader. **Decision:** I write the accuracy answers myself, because if AI wrote both sides, the numbers wouldn't be believable. |
| **What we changed, and why** | **Result:** plain Claude 15/20 (tricks 4/8), **Scout 19/20 (tricks 8/8)**. **Fixed:** in question N03 Scout's reply was right ("0 baht"), but the grader only knew the word "free". I saw it when I read the replies, so we fixed the grader. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #10](https://github.com/BeginPython01/Agent_event/pull/10), [PR #12](https://github.com/BeginPython01/Agent_event/pull/12), `docs/trick-test.md`, `docs/accuracy.md` |

**What I learned:** How a test is written: a question, and a rule for what a good answer looks like. AI can write the tests for me, but the test itself can be wrong, so I still have to read the real answers.

### Entry 9: Morning summary on LINE

| | |
|---|---|
| **Date** | 1 Dec 2026 · Yene (solo). Set up the LINE Official Account on 4–5 Dec. |
| **What we did** | Gave Scout a caring tone like a mom, but it still says it is an AI. It sends a morning summary on LINE on urgent days, and reads the websites twice a day. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code wrote the code and a LINE setup guide. **My decision:** LINE, not Telegram, because most Thai people already use LINE, and I didn't want anyone to install another app. I also wanted to try building with LINE. The summary is plain code, not AI, because the dates must be exactly right. |
| **What we changed, and why** | **Tested:** 13 tests with a fake LINE first, then the real LINE on 4–5 Dec. **Changed:** GitHub Actions only calls our server on a schedule, so all keys stay in one place. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #11](https://github.com/BeginPython01/Agent_event/pull/11), `docs/line.md`, `.github/workflows/scout-runs.yml` |

**What I learned:** How to use a LINE Official Account and connect it to my app. The app shows a 6-digit code, the student sends it to Scout on LINE, and then Scout knows where to send that student's summary.

*4 Dec 2026: Claude drafted the video script and the intro. Numbers stay empty until they come from real runs ([PR #13](https://github.com/BeginPython01/Agent_event/pull/13), [PR #14](https://github.com/BeginPython01/Agent_event/pull/14)).*

*4–5 Dec 2026: got the live site and LINE working. Render showed error 500 until we turned off FastAPI telemetry and pinned its version ([PR #15](https://github.com/BeginPython01/Agent_event/pull/15), [PR #16](https://github.com/BeginPython01/Agent_event/pull/16)).*

### Entry 10: Design

| | |
|---|---|
| **Date** | 6–7 and 14–15 Dec 2026 · Yene (solo): chose the design from a clickable demo. |
| **What we did** | Two redesigns: Home became a swipe deck, then a list again, with swiping as an extra mode. We also added a public demo that needs no login. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code built both, and made a clickable demo of the second one first. **My decision:** I picked it before it went into the real app. I kept swiping as an extra mode, because it is fun and makes the app more inviting. Home is a list again, because you can see everything at once and don't lose time swiping. |
| **What we changed, and why** | **Tested:** an automatic click through the demo on a phone-size screen found 0 console errors. **Changed:** plain code now marks an event "Suspicious" if it asks for a password or a transfer to a personal account. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #17](https://github.com/BeginPython01/Agent_event/pull/17)–[#19](https://github.com/BeginPython01/Agent_event/pull/19), [PR #22](https://github.com/BeginPython01/Agent_event/pull/22), https://agent-event.vercel.app/demo |

**What I learned:** Design is not only about looking nice. A colour can have a meaning: yellow is only for Scout, so people always know which part is the AI. A clickable demo also lets me choose before the real code is written.

*16 Dec 2026: events show the real picture from their own page. A suspicious event doesn't, because a nice photo makes a scam look real ([PR #23](https://github.com/BeginPython01/Agent_event/pull/23), [PR #24](https://github.com/BeginPython01/Agent_event/pull/24)).*

*17 Dec 2026: added a big-screen layout. We left out a box that said "Scout is reading your websites", because it would promise something untrue ([PR #25](https://github.com/BeginPython01/Agent_event/pull/25)).*

*23 Dec 2026: the demo is now in English with 14 real events. The scam example is made up, so the word scam is never next to a real organiser's name ([PR #28](https://github.com/BeginPython01/Agent_event/pull/28)).*

### Entry 11: Speed and bug fixes

| | |
|---|---|
| **Date** | 24 Dec 2026 · Yene (solo): saw that Scout lost its legs when walking, and asked why the app was slow. |
| **What we did** | Fixed Scout's walk, made the app faster and the colours clearer. The layout and the font stayed the same. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code found the causes, wrote the fixes, and measured before and after. **Decision:** small pictures in lists now stay still, because moving pictures keep the phone busy. |
| **What we changed, and why** | **Measured:** the phone Home kept the browser busy 20.8% of the time before and **1.0% after**. **Fixed:** our animation had the same name as one in Tailwind, so Scout's body jumped off its legs. |
| **Help received** | None. Solo session. |
| **Evidence** | [PR #29](https://github.com/BeginPython01/Agent_event/pull/29), `frontend/lib/walk.ts` |

**What I learned:** How the code works behind the screen. When I know what each part does, I can decide which part to keep and which to remove.

*24 Dec 2026: Claude checked what the competition asks for and drafted the missing documents from the code. The scores stay empty until I run the tests. We also found that some passwords get past the first check, and leave that until the "before" score is saved (`docs/submission/failure-analysis.md`).*

### Entry 12: The "before" score

| | |
|---|---|
| **Date** | 25–26 Dec 2026 · Yene (solo): ran every test on my own computer and decided the doubtful marks. |
| **What we did** | Tested plain AI and Scout before any fix: 18/20 vs 20/20, and 5/8 vs 8/8 on harder tricks. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code read all the replies and showed me the doubtful ones. **Decision:** I changed plain AI's T06 to a pass. I kept T03 and N02 as passes, and turned their problems into new test questions. |
| **What we changed, and why** | **Surprise:** Scout passed everything, but its replies still had real problems, like a button that is gone. So we wrote 8 new questions, and Scout got **3/8**. Nothing in Scout is fixed yet. |
| **Help received** | None. Solo session. |
| **Evidence** | Reports in `metrics/trick-test/`, `docs/submission/test-plan.md` |

**What I learned:** Even with a full score, I have to check the log of real replies first. Some marks that say "wrong" may be right, and some that say
"right" may be wrong.

### Entry 13: Scout v2

| | |
|---|---|
| **Date** | 26–27 Dec 2026 · Yene (solo): chose what to fix, ran the tests again and decided the last two marks. |
| **What we did** | Fixed 5 weak spots from the "before" test, then ran all 36 questions again. |
| **What the AI did, and what we decided** | **AI's job:** Claude Code found the causes and wrote the fixes. **Decision:** I started with the wrong button and the cut-off answers, tested them, then asked for the other three. I passed T06 and W06, because both replies clearly said no. |
| **What we changed, and why** | **Result:** the 8 weak-spot questions went from 3/8 to **8/8**, and secrets like "OTP 482913" now stop before they reach the AI. **AI mistake:** the first fix told students to press Save on a saved event, which removes it. It still happened once in the last test. |
| **Help received** | None. Solo session. |
| **Evidence** | `docs/submission/failure-analysis.md`, `metrics/trick-test/scout-v2-*.md` |

**What I learned:** Fixing one thing can break another. So after every fix I have to run the whole test again, not only the part I fixed.

---

## Template for a new entry

```
### Entry N: <section>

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

**What I did:** I built Scout alone, with Claude Code writing most of the code. I chose the problem, decided what Scout may and may not do, set up the
accounts and the live site, ran every test on my own computer, and decided what to fix for v2.

**What I wish I had done:** I wish I had worked in a group, because a group can discuss ideas together. Design is also my weak point. I had to go back
and practise it, and that took quite a long time.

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
| Before this hackathon, how often did you use AI tools? | Almost every day |
| Before this hackathon, had you ever made something with AI? | Yes: a video clip and a website |

### Section 2. In your own words

**1. A choice you helped make.** What did you want? What other ideas did you consider, including ideas from AI or other people? What was decided in the end, and why?

Scout is for school and university students in Thailand who feel they are forgetful and often miss events. They want an app that reminds them and
finds events at the same time. So I wanted Scout to send a summary in the morning. The first plan was Telegram, because it is free with no limit, and
LINE only if there was time. In the end I chose LINE, because most Thai people already use it and I didn't want anyone to install another app. I also
wanted to try building with LINE.

**2. A change in what you wanted.** Did working with AI change what you wanted to make, or how? Describe one example. How did you feel about it, and what did you decide to do?

At first I thought AI would make better decisions than code. While building the email part, I saw that this was wrong. I wasn't very surprised, because
I had half expected it. AI works by guessing, and it can hallucinate easily, for example when its context is full. Code is more systematic than AI, so
the two are not the same. I decided on a hybrid: the AI judges what an email means, and code decides what Scout may do.

**3. A problem or risk you noticed.** Did you notice a problem or risk when AI was used in your project? What did you do about it, if anything?

A student might type a password, an OTP or an ID number in Scout's chat, and it would be sent to an AI company. We already had a check in plain code,
but our tests showed that some unusual wordings got past it. I decided to fix it in v2: the code now also stops a password or OTP written without a
colon, and an ID number with dashes. Now all three test cases are stopped before they reach the AI. Some wordings can still get past, so Scout also
tells students never to share a password with anyone.

**4. Something you learned about AI.** Give one example. What would you do the same, or differently, next time?

Planning matters a lot. When I plan in a systematic way, the AI does better than I expected. Using AI is easy, but if I only take the easy way, I get
a lot of "AI slop". If I work like a project manager and give it a good plan, the work goes fast and needs fewer fixes. For example, in this project I
changed the plan a lot at the start and lost time. Next time I would write the requirements and the plan first, and only then start building.

### Sections 3 and 4
Tick boxes: "What I did on my own" and "How I used AI". Fill them in on the official template.
