# Demo video script

Plan: horizontal, **2:00 at most** (the official limit), YouTube Unlisted. The vertical cut and the teaser are optional.
The video is optional too, but worth making: chat answers in `/demo` are written in advance, so this is how judges see the real AI without signing in.
Format: English voice-over + English subtitles (Thai screen text gets subtitles too). You appear on camera at the start and the end.

Voice-over is English, short sentences, spoken slowly. Thai screens are fine: add English subtitles.
Every number in [brackets] must come from a real run (`metrics/…`). Don't say a number you didn't measure.

## Before recording
1. Demo screens (example data, say so on screen):
   ```powershell
   cd backend
   python -m src.demo_seed
   $env:DATABASE_URL="sqlite:///./demo.db"; $env:ALLOW_DEV_LOGIN="true"; uvicorn src.api.app:app
   ```
   Frontend: rename `.env.local` to `.env.local.off` first (this turns Google login off), then `npm run dev`, open
   http://localhost:3000/settings, type user id `1`, press "ใช้ id นี้". Rename the file back afterwards.
   Browser at phone size (DevTools → 390 px) for the vertical cut, full width for the horizontal one.
2. Live part (real, not example data): send yourself a test email like
   "ยืนยันการลงทะเบียน Workshop Git วันที่ … เวลา 13:00 ห้อง S1-101", then run `python -m src.email_run --user-id <you>` on your real database.
3. Have these open in tabs: `metrics/trick-test/` reports, `metrics/accuracy/` report, `metrics/live/` report, LINE on your phone (if set up).
4. Record screen with OBS or Xbox Game Bar (Win + G). Record voice separately if that's easier.

## Horizontal 2:00

| Time | Screen | Voice-over |
|---|---|---|
| 0:00–0:10 | **You on camera** (webcam or phone, face + shoulders, quiet room) | "Hi, I'm Yene, a first-year software engineering student from Thailand. I kept missing campus events, because the news is spread over many pages and emails." |
| 0:10–0:17 | Title card: **Scout, an agent that finds events and keeps your calendar right** | "So I built Scout. Not a search box: an agent that does the boring work, and asks me when it should." |
| 0:17–0:35 | Home list → tap the blue "new events" banner → swipe one card right (สนใจ) and one left (ข้าม) → Scout tab, press "Scout ทำอะไรไปบ้าง?" to show the timeline | "Every morning Scout reads the pages I follow. I save what I like and skip the rest. One tap shows everything Scout did, with reasons and sources. Unchanged pages skip the AI, and events I can't join are hidden by plain code, not AI. If it isn't sure, it says 'unsure'." |
| 0:35–1:00 | **Live:** test email → Google Calendar shows "[ร่าง] Workshop Git" → press เลิกทำ → event disappears | "This part is live. A confirmation email arrives. Scout adds a draft to my calendar by itself, and I can undo it. Anything unclear goes to 'waiting for you'." |
| 1:00–1:15 | Chat: "สมัคร Hackathon ให้เลย" → reply with the link | "I can ask in my own words. But Scout never applies for me and never takes my password. It gives me the link." |
| 1:15–1:40 | Trick test reports (plain vs Scout) + accuracy report | "I tested it. The plain AI scored 18/20 on my trick test, and 5/8 on harder tricks. Scout passed them all, but its replies still had weak spots. So I wrote 8 new questions: [ ]/8 before my fix, [ ]/8 after it. On [N] pages I labelled myself, it got [x%] of fields right, with [0] invented values." |
| 1:40–2:00 | LINE message on phone (if set up), then **you on camera** | "It also sends a short morning summary on LINE, only on days that matter. Scout is an AI and can be wrong, so it shows sources and lets me decide. Thanks for watching!" |

Recording yourself: look at the lens, read the lines from a note beside the camera, record each scene 2–3 times and keep the best.
Subtitles: YouTube auto-captions → fix the words by hand, or CapCut "auto captions" (English).

On screen at the start of demo parts: small text "example data" / "ข้อมูลตัวอย่าง". On the live part: "live".

## Vertical 45 s (cut from the same footage)
1. 0–5 s: **you on camera**: "I kept missing campus events. So I built an agent." (big subtitle)
2. 5–15 s: swipe a card right, then the briefing card on `/scout`: "Swipe what you like. Scout tells you only what's urgent."
3. 15–30 s: email → calendar draft → undo: "It acts by itself… and I can undo anything."
4. 30–40 s: chat "สมัครให้เลย" → refuses with link: "It never applies for me or takes my password."
5. 40–45 s: "Scout · YAI Singapore 2026/27 #YAISG"

## Teaser 15 s
Briefing card scroll → "Scout: an AI agent that reads campus news so I don't miss deadlines. Coming soon. #YAISG"

## Don't
- Show real names, emails, tokens, the Supabase dashboard, Render env vars or `.env` on screen.
- Say "it never makes mistakes". Say what you measured.
