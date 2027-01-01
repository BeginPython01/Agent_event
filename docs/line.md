# LINE morning summary: setup

Scout sends the morning summary (the same text as the card on the home page) to students who linked LINE.
It only sends on days with something urgent (due within 3 days, or Scout is waiting for an answer),
plus a weekly look-ahead on Monday. Free plan: 200 messages/month, replies don't count.

```
student sends code on LINE ──> LINE ──> POST /line/webhook (Render) ──> saves LINE user id
cron-job.org 07:30 / 07:40 (GitHub = backup) ──> POST /jobs/pipeline, then /jobs/morning (Render) ──> LINE push ──> student's phone
```

## 1. Create Scout's LINE Official Account (you, once)
1. Go to https://entry.line.biz → **Create a LINE Official Account** → log in with your LINE.
2. Name it `Scout` (category: Education). Free plan.
3. In **LINE Official Account Manager** → **Settings** → **Messaging API** → **Enable Messaging API** → create a provider (any name, e.g. your own).
4. Still in Manager → **Settings** → **Response settings**: turn **Webhook ON**, **Auto-response OFF**, **Greeting message OFF** (Scout answers by itself).
5. **Add friends** (Gain friends) → **Add friend tools** → copy the URL (`https://lin.ee/...`).

## 2. Get the 2 keys (LINE Developers)
1. https://developers.line.biz/console → your provider → the `Scout` channel.
2. **Basic settings** → copy **Channel secret**.
3. **Messaging API** tab → **Channel access token (long-lived)** → **Issue** → copy.
4. These are secrets: paste them only into Render (and your own `.env`), never into chat or git.

## 3. Render (backend) environment variables
| Name | Value |
|---|---|
| `LINE_CHANNEL_SECRET` | from step 2.2 |
| `LINE_CHANNEL_ACCESS_TOKEN` | from step 2.3 |
| `LINE_ADD_FRIEND_URL` | from step 1.5 |
| `LINE_BOT_BASIC_ID` | optional: Scout's basic ID (starts with `@`, top of the LINE OA Manager home page). Adds a "เปิด LINE พร้อมรหัส" link so students only tap Send. If `LINE_ADD_FRIEND_URL` is empty, the add-friend link is built from this too |
| `APP_URL` | your Vercel URL |
| `JOB_SECRET` | random text: `python -c "import secrets; print(secrets.token_urlsafe(32))"` |

Save → Render redeploys.

## 4. Webhook URL (LINE Developers → Messaging API tab)
1. **Webhook URL** = `https://<your-render-name>.onrender.com/line/webhook` → **Update**
2. Turn on **Use webhook** → **Verify** → should say *Success* (if it times out, open `/health` first to wake Render, then Verify again).

## 5. Schedule: 07:30 (pages), 07:40 (LINE) and 20:30 (pages)
Three parts work together:

| Part | Job | Weak spot |
|---|---|---|
| The server itself (`backend/src/keep_awake.py`) | stays awake, see `docs/deploy.md` | can't wake itself after a restart or a failed deploy |
| cron-job.org | starts the runs on time | can't use a sleeping server: Render answers with a 258 KB "Application loading" page, and the job says "output too large" |
| GitHub Actions | the backup: wakes the server and does the same runs | GitHub starts it 5 to 8 hours late |

Running twice is safe: unchanged pages are skipped, and a student gets at most one summary a day.

### 5a. cron-job.org: 3 jobs
All jobs: time zone `Asia/Bangkok`, method `POST`, header `X-Job-Secret` = the same text as `JOB_SECRET` on Render.

| Job | Address | Crontab expression |
|---|---|---|
| Read pages, morning | `https://<your-render-name>.onrender.com/jobs/pipeline` | `30 7 * * *` |
| LINE summaries | `https://<your-render-name>.onrender.com/jobs/morning` | `40 7 * * *` |
| Read pages, evening | `https://<your-render-name>.onrender.com/jobs/pipeline` | `30 20 * * *` |

**Test run** on a "Read pages" job should answer 200. 403 = the secret is not the same as on Render.
A test run of "LINE summaries" sends today's real summaries.
"Output too large" = the server was asleep: look in Render → Logs for the `keep-awake` line.
After more than 25 failures cron-job.org turns a job off by itself: fix the cause, then turn **Enable job** on again.

### 5b. GitHub: 2 secrets for the backup
Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**, twice:
- `SCOUT_API_URL` = `https://<your-render-name>.onrender.com`
- `JOB_SECRET` = the same text as on Render

Test: **Actions** tab → **Scout runs** → **Run workflow**, then choose:
- **by time**: read pages, and send LINE only from 06:00 to 12:00 Thai time
- **everything**: read pages and send LINE now. The log shows e.g. `{"sent":1,"quiet":0,...}`
- **only wake**: only wake the server, for testing

The run can say *Queued* for 10 minutes or so, until GitHub has a free macOS computer. It uses macOS because Render mostly
refuses to wake the server for GitHub's ubuntu computers (`hibernate-rate-limited`).
You can do this step before LINE is ready: without LINE keys the summary step just says LINE isn't set up.

## 6. Try it as a student
1. Web app → **ตั้งค่า** → **เชื่อม LINE** → add Scout as a friend → send the 6-digit code shown (or tap **เปิด LINE พร้อมรหัส**).
2. Scout replies "เชื่อม LINE กับ Scout แล้ว ✅", and the web card turns into "เชื่อมแล้ว ✓" by itself (it checks every 3 seconds).
3. Put an event that closes tomorrow on your board → run the workflow → the summary arrives on LINE.

## Safety notes
- Webhook bodies are checked with the channel secret (`X-Line-Signature`); anything else gets 401.
- What students type on LINE is never sent to Claude or stored. Scout only looks for a 6-digit code;
  passwords and crisis words get the same fixed answers as the web chat.
- Codes: random 6 digits, 15 minutes, single use, max 5 wrong tries per LINE account per day.
- Unlink anytime in settings; blocking Scout on LINE also unlinks.
