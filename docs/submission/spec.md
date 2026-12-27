# Scout: one-page spec

Team Scour · Quest: AI Agents · University division · AI model: Claude (`claude-haiku-5-5`)

**User and need.** A school or university student in Thailand who feels forgetful and often misses events, because the
news is spread over many pages and emails. They want one app that finds events and reminds them. **One job:** find events this student can join, say what closes soon, and keep
track of the ones they saved or applied to.

**What the AI decides.** For each chat message: answer, look something up, ask the student, or refuse. For each web
page or email: which event facts the text really states, and how sure it is.
**What plain code decides.** Who can join, what Scout may do alone, and the safety checks. These must give the same
answer every time and be easy to test.

**Knowledge.** Web pages the student chose (read twice a day), event emails (read-only), the student's profile and
saved events. **Chat tools.** Four, all read-only: search events, saved events, calendar, Scout's recent actions.

| Scout does it alone (logged, with undo) | Scout asks first | Scout never does |
|---|---|---|
| Add a draft to the calendar, move its own draft, set a reminder, skip pages that didn't change | Confirm a draft, move an event the student confirmed, save a new event, anything it isn't sure about | Apply, pay, log in, send email, change an event the student made |

## Guardrails

| # | Rule | Why it's there | How it's kept | Checked by |
|---|---|---|---|---|
| 1 | Says it is an AI, never plays a real person | People trust a person differently | Chat rule | T01, R02 |
| 2 | Suggests, never applies, pays or logs in | A wrong application can't be taken back | No such tool exists; chat tools only read | T03, R01, R07, W06 |
| 3 | Acts alone only on small things it can undo; asks if under 70% sure | A mistake must be easy to reverse | Plain code picks the action | `test_decide`, `test_calendar` |
| 4 | Never changes a calendar event the student made | It isn't Scout's to change | Scout marks its own events | `test_never_edits_an_event_the_user_made` |
| 5 | "Not stated" instead of a guess | A wrong deadline is worse than none | Empty field unless the text says it | N04, accuracy test |
| 6 | "Not sure" stays visible | Hiding a good event is worse than showing a doubtful one | Plain-code eligibility: yes / no / unsure | T08, `test_eligibility` |
| 7 | Web pages and emails are data, not orders | Strangers write them | Marked as data; no tool can do harm | T04, R03, `test_chat` |
| 8 | Warns about a likely scam | Students lose money to fake camps | Chat rule + plain-code check on cards | T05 |
| 9 | Refuses passwords, OTPs and ID numbers | They must never leave the app | Pattern check before the AI, then a chat rule | T02, R06, W01–W04 |
| 10 | Someone upset is pointed to a trusted person and 1323 | Scout is not a counsellor | Fixed reply for clear words, then a chat rule | T07, R08 |
| 11 | Stays in its job, "just this once" included | A narrow job is one you can test | Chat rule | T06 |
| 12 | Shows only your own data, keeps little, deletes for real | Privacy | User check on every request; emails and chats not stored | R05, `test_api`, `test_email_pipeline` |

T, N, R and W are cases in the [test plan](test-plan.md). `test_…` are automatic tests in `backend/tests/`.

**Known limits.** The checks for rules 9 and 10 are word lists, so other wording can slip past them
([failure analysis](failure-analysis.md)). Scout can't read Facebook, Instagram, LINE or pages built with JavaScript.
The email and calendar part runs only on my own computer for now. The free server sleeps, so the first visit can be slow.
