# Deploy Scout (free tier)

| Part | Where | Why |
|---|---|---|
| Database | Supabase Postgres | Render's free disk is wiped on every restart, so SQLite would lose data |
| Backend (FastAPI) | Render, Web Service, Free | runs Python, deploys from GitHub on every push to `main` |
| Frontend (Next.js) | Vercel, Hobby | made by the Next.js team, zero config |
| Timer | cron-job.org, Free, starts a GitHub Actions workflow | cron-job.org is on time; GitHub can wake Render. Neither can do both |

## 1. Database URL (Supabase)
Supabase → **Connect** (top bar) → **Session pooler** → copy the URI and put your database password in place of `[YOUR-PASSWORD]`.
Use the *Session pooler*, not *Direct connection*: direct is IPv6 only and Render's free plan can't reach it.
This URL contains your password: paste it only into Render, never into chat or git.

## 2. Backend on Render
1. render.com → sign up with GitHub → **New → Web Service** → pick `Agent_event`
2. Root Directory `backend` · Runtime Python · Build `pip install -r requirements.txt` · Start `uvicorn src.api.app:app --host 0.0.0.0 --port $PORT` · Instance **Free**
3. Environment variables:
   - `DATABASE_URL` = the Session pooler URI from step 1
   - `SUPABASE_URL` = `https://<project>.supabase.co`
   - `FRONTEND_ORIGINS` = your Vercel URL (fill in after step 3; `http://localhost:3000` until then)
   - `ANTHROPIC_API_KEY` = a NEW key (rotate the old one first): the chat box calls Claude
   - optional `CHAT_DAILY_LIMIT` (default 40 messages per user per day, caps the cost)
   - do NOT set `ALLOW_DEV_LOGIN`
4. Health Check Path (Advanced) = `/health` → **Deploy**. Test: `https://<name>.onrender.com/health` → `{"ok":true}`

## 3. Frontend on Vercel
1. vercel.com → sign up with GitHub → **Add New → Project** → import `Agent_event`
2. Root Directory `frontend` (framework is detected as Next.js)
3. Environment variables: `NEXT_PUBLIC_API_URL` (Render URL), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → **Deploy**

## 4. Connect them
- Render → Environment → `FRONTEND_ORIGINS` = `https://<name>.vercel.app` (no trailing slash)
- Supabase → Authentication → URL Configuration: Site URL = Vercel URL, add `https://<name>.vercel.app/**` to Redirect URLs
- Google Cloud needs no change (Google only talks to Supabase's callback)

## Notes
- Render free sleeps after 15 min without visitors; the first request then takes ~30-60 s.
  The backend keeps itself awake on Render (below).
- Gmail/Calendar runs (`python -m src.email_run`) still run on your own computer until Phase 5. Set the same
  `DATABASE_URL` in your local `backend/.env` so their results show up on the website.
- Twice-a-day runs + LINE morning summary: set `JOB_SECRET` on Render (`docs/line.md` step 3), then follow `docs/line.md` step 5.
  cron-job.org starts the GitHub workflow at 07:30 and 20:30 (Thai time). The workflow wakes the server, reads the pages, and sends LINE in the morning.
- GitHub also has its own schedule in the workflow as a backup. Running both is safe: unchanged pages are
  skipped, and a student gets at most one summary a day.
- New `JOB_SECRET`? Change it in both places: Render and GitHub. A run with the old one gets 403.
- The GitHub key on cron-job.org expires. After that day the runs stop with 401: make a new one (`docs/line.md` step 5b).

## Keep the server awake (built in)
Render's free server sleeps after 15 minutes with no visitors. On Render the backend asks its own
`/health` every 10 minutes (`backend/src/keep_awake.py`), so it never reaches 15 quiet minutes.
`/health` touches no database and calls no AI, so it costs nothing. No cron-job.org job is needed for this.

- It turns on by itself on Render (Render sets `RENDER_EXTERNAL_URL`). Nothing to set up.
- Check: Render → Logs shows `keep-awake: pinging https://<name>.onrender.com/health every 10 min` after a deploy,
  then a `GET /health` line every 10 minutes.
- Turn it off: Render → Environment → `KEEP_AWAKE` = `0` (e.g. after judging).
- If the server falls asleep anyway (a restart, a failed deploy), it can't wake itself. The 07:30 / 20:30
  GitHub run, or any visitor, wakes it, and the pings start again.
- Free plan hours: awake all month is about 744 of Render's 750 free hours. That only fits if this is the
  only free service in the Render account.
