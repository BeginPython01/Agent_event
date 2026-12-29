# LINE morning summary: setup

Scout sends the morning summary (the same text as the card on the home page) to students who linked LINE.
It only sends on days with something urgent (due within 3 days, or Scout is waiting for an answer),
plus a weekly look-ahead on Monday. Free plan: 200 messages/month, replies don't count.

```
student sends code on LINE ──> LINE ──> POST /line/webhook (Render) ──> saves LINE user id
cron-job.org 07:30 ──> GitHub Actions wakes Render ──> POST /jobs/pipeline, then /jobs/morning ──> LINE push ──> student's phone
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

## 5. Schedule: 07:30 (pages + LINE) and 20:30 (pages)
Two free services share the job, because each one is good at one half:

| | On time | Can wake Render |
|---|---|---|
| cron-job.org | yes | no: a sleeping Render answers with a 258 KB "Application loading" page, and cron-job.org stops with "output too large" |
| GitHub Actions | no: its own schedule starts 5 to 8 hours late | yes, from a macOS computer. Render mostly refuses GitHub's ubuntu ones (`hibernate-rate-limited`) |

So cron-job.org is the clock, and GitHub does the work.

### 5a. GitHub: 2 secrets
Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**, twice:
- `SCOUT_API_URL` = `https://<your-render-name>.onrender.com`
- `JOB_SECRET` = the same text as on Render

Test: **Actions** tab → **Scout runs** → **Run workflow**, then choose:
- **by time**: read pages, and send LINE only from 06:00 to 12:00 Thai time (this is what cron-job.org uses)
- **everything**: read pages and send LINE now. The log shows e.g. `{"sent":1,"quiet":0,...}`
- **only wake**: only wake the server, for testing

You can do this step before LINE is ready: without LINE keys the summary step just says LINE isn't set up.

### 5b. GitHub: a key that can only press "Run workflow"
GitHub → your picture → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
- **Expiration**: after the finals, e.g. 1 March 2027. After that day the runs stop with 401 until you make a new one
- **Repository access**: **Only select repositories** → `Agent_event`
- **Permissions** → **Repository permissions** → **Actions** → **Read and write**. Nothing else

Copy it straight into cron-job.org. Never paste it into a chat, a file or a screenshot. If it leaks, delete it on the same page.

### 5c. cron-job.org: 1 job
| Field | Value |
|---|---|
| URL | `https://api.github.com/repos/BeginPython01/Agent_event/actions/workflows/scout-runs.yml/dispatches` |
| Crontab expression | `30 7,20 * * *`, time zone `Asia/Bangkok` |
| Request method | `POST` |
| Header `Authorization` | `Bearer <the key from 5b>` |
| Header `Accept` | `application/vnd.github+json` |
| Header `Content-Type` | `application/json` |
| Request body | `{"ref":"main"}` |

**Test run** should answer 200 or 204, and a new run appears in the **Actions** tab within a minute. It can say *Queued* for 10 minutes or so, until GitHub has a free macOS computer.
401 = the key is wrong or expired. 403 or 404 = the key has no access to this repo or to Actions.

GitHub's own schedule stays in the workflow as a backup. Running twice is safe: unchanged pages are skipped, and a student gets at most one summary a day.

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
