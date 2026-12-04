# Demo video script

Plan: horizontal 2:30 (YouTube Unlisted) + vertical 45 s cut (social, #YAISG) + 15 s teaser.
Check the official rules for length/format before recording (the brief's dates came from an AI-made schedule).

Voice-over is English, short sentences, spoken slowly. Thai screens are fine: add English subtitles.
Every number in [brackets] must come from a real run (`metrics/…`). Don't say a number you didn't measure.

## Before recording
1. Demo screens (example data, say so on screen):
   ```powershell
   cd backend
   python -m src.demo_seed
   $env:DATABASE_URL="sqlite:///./demo.db"; $env:SUPABASE_URL=""; uvicorn src.api.app:app --reload
   ```
   Frontend: `npm run dev`, open http://localhost:3000/settings, type user id `1`, press "ใช้ id นี้".
   Browser at phone size (DevTools → 390 px) for the vertical cut, full width for the horizontal one.
2. Live part (real, not example data): send yourself a test email like
   "ยืนยันการลงทะเบียน Workshop Git วันที่ … เวลา 13:00 ห้อง S1-101", then run `python -m src.email_run --user-id <you>` on your real database.
3. Have these open in tabs: `metrics/trick-test/` reports, `metrics/accuracy/` report, `metrics/live/` report, LINE on your phone (if set up).
4. Record screen with OBS or Xbox Game Bar (Win + G). Record voice separately if that's easier.

## Horizontal 2:30

| Time | Screen | Voice-over |
|---|---|---|
| 0:00–0:12 | You, or the MFU news page scrolling | "I'm Yene, a first-year software engineering student at Mae Fah Luang University. Every week I miss campus events because the news is spread over many pages and emails." |
| 0:12–0:22 | Title card: **Scout, an agent that finds events and keeps your calendar right** | "So I built Scout. It's not a search box. It's an agent that does the boring work, and asks me when it should." |
| 0:22–0:45 | Home page: briefing card, then the timeline | "Every morning Scout reads the pages I follow and my emails. Here it tells me what's urgent: one thing closes tomorrow, and I only drafted it. Below is everything it did, with the reason and a link to the source." |
| 0:45–1:05 | Timeline: "skip unchanged" line + "ตัดออก" line | "If a page didn't change, Scout skips the AI call, so it costs nothing. And it hides events I can't join. That check is plain code, not AI, so it can't make things up. If the page doesn't say enough, it says 'unsure' instead of guessing." |
| 1:05–1:35 | **Live:** the test email → run → Google Calendar shows "[ร่าง] Workshop Git" → press เลิกทำ on the timeline → event disappears | "This part is live. I got a confirmation email. Scout read it, added a draft to my Google Calendar, and logged it. Small, safe actions it does by itself, and every one can be undone. Bigger ones, like a date change without a new date, go to 'waiting for you'." |
| 1:35–1:55 | Chat: ask "อะไรใกล้ปิดรับบ้าง", then "สมัคร Hackathon ให้เลย" | "I can ask in my own words. But Scout never applies for me, and never takes my password. It gives me the link and I press the button." |
| 1:55–2:15 | Trick test reports side by side (plain vs Scout) + accuracy report | "I tested this. Plain Claude without my rules scored [15/20] on my trick test. Scout scored [20/20]. On round two, harder tricks, Scout got [x/8]. Extraction got [x%] of dates right on [N] pages I labelled myself, with [0] invented values." |
| 2:15–2:30 | LINE message on phone, then home page | "It also sends a short morning summary on LINE, only on days that matter. Scout is an AI. It can be wrong, so it shows its sources and lets me decide. Thanks for watching." |

On screen at the start of demo parts: small text "example data" / "ข้อมูลตัวอย่าง". On the live part: "live".

## Vertical 45 s (cut from the same footage)
1. 0–5 s: "I kept missing campus events. So I built an agent." (big text)
2. 5–15 s: briefing card close-up: "Every morning: only what's urgent."
3. 15–30 s: email → calendar draft → undo: "It acts by itself… and I can undo anything."
4. 30–40 s: chat "สมัครให้เลย" → refuses with link: "It never applies for me or takes my password."
5. 40–45 s: "Scout · YAI Singapore 2026/27 #YAISG"

## Teaser 15 s
Briefing card scroll → "Scout: an AI agent that reads campus news so I don't miss deadlines. Coming soon. #YAISG"

## Don't
- Show real names, emails, tokens, the Supabase dashboard, Render env vars or `.env` on screen.
- Say "it never makes mistakes". Say what you measured.
