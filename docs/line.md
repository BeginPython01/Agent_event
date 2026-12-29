# LINE morning summary: setup

Scout sends the morning summary (the same text as the card on the home page) to students who linked LINE.
It only sends on days with something urgent (due within 3 days, or Scout is waiting for an answer),
plus a weekly look-ahead on Monday. Free plan: 200 messages/month, replies don't count.

```
student sends code on LINE ──> LINE ──> POST /line/webhook (Render) ──> saves LINE user id
cron-job.org 07:30 (GitHub = backup) ──> POST /jobs/pipeline, then /jobs/morning (Render) ──> LINE push ──> student's phone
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

## 5. Morning schedule (GitHub)
Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**, twice:
- `SCOUT_API_URL` = `https://<your-render-name>.onrender.com`
- `JOB_SECRET` = the same text as on Render

Test now: **Actions** tab → **Scout runs** → **Run workflow**. The log shows the page run, then e.g. `{"sent":1,"quiet":0,...}`.
It then runs by itself at 07:30 (pages + LINE) and 20:00 (pages only), Thai time.
These 2 secrets (plus `JOB_SECRET` on Render) also turn on the twice-a-day page reading, so you can do this step before LINE is ready
(without LINE keys the summary step just says LINE isn't set up).

### Outside timer: cron-job.org (the main one since 28 Dec)
GitHub starts its runs 5 to 8 hours late. So cron-job.org calls the same addresses on time, and GitHub is the backup.
The backup runs on a macOS computer, because Render mostly refuses to wake the free server for GitHub's ubuntu ones (`hibernate-rate-limited`).
To test only the waking: **Run workflow** → tick **Only wake the server**. It reads no pages and sends no LINE messages.
All jobs use time zone `Asia/Bangkok`. The jobs that start work use `POST` and the header `X-Job-Secret` = the same text as on Render.

| Job | Address | Crontab expression |
|---|---|---|
| Wake the server | `GET /health` | `*/5 7,19 * * *` |
| Read pages, morning | `POST /jobs/pipeline` | `30 7 * * *` |
| LINE summaries | `POST /jobs/morning` | `40 7 * * *` |
| Read pages, evening | `POST /jobs/pipeline` | `0 20 * * *` |

cron-job.org stops waiting after 30 seconds and shows "failed", but Scout still finishes the run. Don't knock all day: it would use about 744 of Render's 750 free hours a month.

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
