# Project intro (English)

## Short (about 50 words)
Scout is an AI agent for university students. It reads campus news pages and event emails, checks which
events I can actually join, keeps my Google Calendar up to date, and sends a short morning summary.
It does small, safe actions by itself (all undoable) and asks me before anything bigger.

## Full (about 250 words)
I'm a first-year Software Engineering student at Mae Fah Luang University. Campus events are posted across
many news pages and emails, and I kept finding out about them after the deadline. Search engines didn't help,
because the problem isn't finding a list: it's noticing in time, knowing whether I can join, and keeping my
calendar right when organisers change dates.

Scout is an agent built for that. Twice a day it reads the pages I follow and the emails about events I applied
for. Claude extracts event details (dates, deadline, fee, who can join) with a strict rule: if the text doesn't say
it, leave it empty. Plain code, not AI, then checks eligibility against my profile and answers "eligible", "not
eligible" or "unsure", so it never hides an event just because information is missing.

Scout follows an autonomy table. Small, reversible actions (adding a draft to my calendar, moving an event when
an email gives the new date) it does by itself and logs on a timeline with the reason and source, each with an
undo button. Anything unclear goes to "waiting for you". It never applies for me, never asks for passwords, and
treats web pages and emails as data, not instructions.

I can also chat with Scout in Thai or English, and get a morning summary in the app or on LINE. I tested it with
a [28]-case trick test and an accuracy set I labelled myself. Results: [fill in from metrics/].

## How I used AI (disclosure)
- Claude Code helped write most of the code and tests and explained each part; I made the product decisions,
  tested it, and wrote the accuracy labels and this intro's facts myself. [check and edit]
- Scout itself uses Claude (Haiku) for reading pages and for chat. Eligibility, the morning summary and all
  safety guards are plain code.
- Full details and dates: `docs/process-log.md`.
