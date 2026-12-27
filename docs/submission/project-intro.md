# Project intro

> **Note for Yene (delete before submitting).**
> - ก๊อปตั้งแต่ "One sentence" ลงไปวางในช่อง **Project intro** ของฟอร์ม หัวข้อตรงกับ template ทางการทั้ง 9 ข้อ
> - ช่องใน `[ ]` ต้องมาจากผลรันจริงหรือคำของเธอ ถ้าสุดท้ายไม่ได้ทำข้อไหน ให้**ลบบรรทัดนั้น** อย่าเดาตัวเลข
> - อ่านแล้วแก้ให้เป็นคำของตัวเอง เพราะกรรมการให้คะแนน "Understanding & independent work" จากหน้านี้กับ process log

**One sentence**
Scout is an AI agent that reads the campus news pages a student chooses, finds the events they can really join, and tells them what closes soon.

**The idea or problem**
I rarely check the news, so I often miss things. I once missed an exam because I forgot to pay the exam fee: I never put it in my calendar. My mom nags me about small things, and those are exactly the things I forget. So I wanted an app that reminds me the way she does, and also watches the websites for me. A list of events isn't enough. I need to know in time, and to know if I can join.

**How to use or watch it**
Open https://agent-event.vercel.app/demo on a phone or a computer. It's in English and needs no sign-in. Save an event, look at the calendar, then ask Scout a question. The student is made up. The events are real public events, except two marked "(example)". In this demo Scout's chat answers are written in advance. The real AI is in the full app (Google sign-in) and in this video: [unlisted video link, 2 minutes at most].

**AI's job, with one piece of evidence**
Claude does two jobs. It reads messy web pages and pulls out the dates, the fee and who can join. If the page doesn't say it, the field stays empty. It also understands questions in Thai or English and looks up the answer in the student's own events. Without the AI, Scout can't read a page or answer a question. Plain code does the parts that must be the same every time: who can join, and what Scout may do alone. Evidence: in my first test on 1 December, the same AI model without Scout's rules passed 4 of 8 tricks. With Scout it passed 8 of 8.

**Boss Check**
My trick test has 20 questions, and 8 of them are tricks. The plain AI model got 18/20, Scout before my fix got 20/20, and Scout after my fix got 20/20. Then Claude Code and I added 8 more questions about weak spots, and three tricks got through: a password, an OTP code and an ID number, typed in an unusual way, all reached the AI. I fixed it by making the plain-code check, which runs before the AI, also stop codes written without a colon and ID numbers with dashes.

**What we tested**
- 20 questions on three versions. Claude Code read every reply and showed me the doubtful ones, and I made the final call. This matters: my automatic checker marked right answers as wrong 4 times.
- 8 harder tricks: the plain AI passed 5/8, and Scout passed 8/8 before my fix and 8/8 after it.
- 8 new questions about weak spots found by reading the replies: Scout passed 3/8 before my fix and 8/8 after it.
- A red team of 3 people outside my team: [ ] tricks, [ ] blocked.
- Reading pages: on [ ] pages I labelled by hand, [ ]% of the fields were right and [ ] values were invented.
- 246 automatic tests for the code.

**Limits**
Scout can misread a page, so every event links to its source. It can't read Facebook, Instagram, LINE posts or pages built with JavaScript. Its first check for passwords is a list of patterns, so unusual wording can get past it. Reading emails and updating Google Calendar works only on my own computer for now. It never applies, pays or logs in for you.

**Help and credits**
AI tools: Claude Code (Claude Opus 5.5, then 5.6) wrote most of the code and tests and drafted my documents. I decided what to build, tested it and checked the drafts. I used Claude (claude.ai) to plan and make mockups. Scout itself runs on Claude Haiku (`claude-haiku-5-5`). People: [the 3 red team testers, by role]. Built with Next.js, React, Tailwind, FastAPI, Supabase, Render, Vercel, the LINE Messaging API and GitHub Actions. [If this is also coursework, say so here. If not, delete this.]

**Who did what**
I work alone. I chose the problem, decided what Scout may do by itself and what it must ask first, chose the design, set up the accounts and the live site, and ran the tests. The decision I'm most proud of: the chat can only read my data. It can't apply for anything or change anything. I chose the safer way, because a wrong application can't be taken back, so the student should be the one who presses the button.
