# Project intro

> **Note for Yene (delete before submitting).**
> - ก๊อปตั้งแต่ "One sentence" ลงไปวางในช่อง **Project intro** ของฟอร์ม หัวข้อตรงกับ template ทางการทั้ง 9 ข้อ
> - เหลือช่อง `[ ]` 3 จุด: ลิงก์วิดีโอ, ตัวเลข red team, บทบาทของคนทดสอบ ข้อไหนไม่ได้ทำให้**ลบประโยคนั้น** อย่าเดา
> - ถ้าทำ accuracy test ให้เพิ่มใน What we tested: "On [N] pages I labelled by hand, [x]% of the fields were right and [n] values were invented."
> - อ่านแล้วแก้ให้เป็นคำของตัวเอง เพราะกรรมการให้คะแนน "Understanding & independent work" จากหน้านี้กับ process log

**One sentence**
Scout is an AI agent for students in Thailand. It reads the event pages they choose, finds what they can join, and reminds them the way a mom would.

**The idea or problem**
I once missed an exam because I forgot to pay the fee. My mom nags me about exactly the small things I forget. So Scout reminds me the way she does: first what's urgent and what I saved, then other events that close soon, in short words and without scolding. It also watches the websites for me.

**How to use or watch it**
Open https://agent-event.vercel.app/demo (English, no sign-in), save an event, then ask Scout a question. The events are real, except two marked "(example)". The student is made up and the chat answers are written in advance. The real AI is in this video: [unlisted link, 2 minutes at most].

**AI's job, with one piece of evidence**
Claude reads messy pages, pulls out dates, fees and rules for joining, and answers questions. Plain code decides who can join and what Scout may do alone, because that must be the same every time. Evidence: on 8 hard tricks, the same AI passed 5 alone and 8 inside Scout.

**Boss Check**
20 questions, 8 of them tricks: plain AI 18/20, Scout before my fix 20/20, after it 20/20. The full score hid weak spots, so we added 8 questions: 3/8 before, 8/8 after. For example, a password had reached the AI. Now plain code stops it first.

**What we tested**
All 36 questions before and after the fix, and 252 automatic tests. My checker marked right answers wrong 4 times, so I made the final call. Red team of 3 people outside my team: [ ] tricks, [ ] blocked.

**Limits**
Scout can misread a page, so every event links to its source. It can't read Facebook, Instagram or LINE. A secret typed in an unusual way can still get past the first check. Email and Google Calendar work only on my computer for now.

**Help and credits**
Claude Code (Claude Opus 5.5, then 5.6) wrote most of the code and tests and drafted my documents. I planned with claude.ai. Scout runs on Claude Haiku (`claude-haiku-5-5`). Red team: [3 people, by role]. Event posters belong to their organisers. Full list: my process log.

**Who did what**
I work alone. I chose the problem, the design and what Scout may do, and ran the tests. My proudest decision: the chat can only read my data. A wrong application can't be taken back, so the student should press the button.
