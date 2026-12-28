# Scout — Campus Event Agent

AI agent that follows university activities and emails about events you signed up for, keeps your calendar up to date, and tells you what needs your decision. See `PROJECT_BRIEF.md` for the full plan.

**Try it:** [agent-event.vercel.app/demo](https://agent-event.vercel.app/demo) (no login, a made-up student and real public events)

**What works today**
- Reads the websites you choose twice a day and pulls out events with Claude. A value that isn't on the page stays `null`, never guessed.
- Checks if you can join with plain code. Not enough information means "not sure", never hidden.
- Google login, saved events, calendar, chat with Scout, warnings for suspicious events, morning summary on LINE
- Gmail → Google Calendar with undo (runs on your own computer for now: `python -m src.email_run`)

**Built with:** Next.js + Tailwind (Vercel), FastAPI + SQLAlchemy (Render), Postgres + Google login (Supabase), Claude, LINE Messaging API, cron-job.org and GitHub Actions for the schedule

## Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # Windows: copy .env.example .env  — then add ANTHROPIC_API_KEY
```

Web app (needs the API running, or open `/demo` which needs nothing):

```bash
cd frontend
npm install
npm run dev                          # http://localhost:3000
```

## Usage (from `backend/`)

```bash
uvicorn src.api.app:app --reload     # API; open http://127.0.0.1:8000/docs
python -m src.pipeline               # one Scout run over every watched URL
python -m src.main --url https://mfu.ac.th/news/news-seminar.html --follow news-detail --max 3
```

Quick try in `/docs`: `POST /users` → copy the id → use it as the `X-User-Id` header →
`POST /me/watched-urls` → `POST /runs` → `GET /me/events` and `GET /me/actions`.

## Tests

```bash
python -m pytest -q
```

Tests use a fake Claude client, a fake website and a temporary database: no internet, no API key.

## Project layout

```
PROJECT_BRIEF.md     plan, rules, decisions (read first)
CLAUDE.md            instructions for Claude Code
backend/
  src/               models, sources (web, Gmail), extract, eligibility, pipeline, agent, notify (LINE), api, eval
  tests/  data/
frontend/            Next.js web app: app/ (pages), components/, lib/ (logic)
docs/
  guide.html         every file explained in Thai (build: docs/guide/build.py)
  process-log.md     process log for the competition
  submission/        video script, project intro, checklist
  deploy.md line.md  how to put it online
metrics/             reports from the evaluation scripts
.github/workflows/   the twice-a-day schedule
```
