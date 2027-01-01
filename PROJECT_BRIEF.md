# Project Brief: Scout — Campus Event Agent (YAI Singapore 2026/27, quest AI Agents)

> วิธีใช้: เปิดไฟล์นี้ให้ AI อ่านก่อนเริ่มงานทุกครั้ง แล้วสั่งว่า "เริ่ม Phase X"
> อัปเดตล่าสุด: 28 Nov 2026 (ปรับแผนให้ตรงกับตารางปิดเทอม: ส่งงาน 3 ม.ค.)

---

## 1. บทบาทของ AI (อ่านก่อนเริ่มทุกครั้ง)

- เราเป็นนักศึกษา Software Engineering ปี 1 ยังกำลังเรียนรู้อยู่
- คุยเป็นภาษาไทย ใช้ศัพท์เทคนิคเป็นภาษาอังกฤษได้
- **ทุกครั้งที่เขียนโค้ด ให้อธิบายสั้น ๆ ว่าทำไมเขียนแบบนี้** และเลือกวิธีที่อ่านง่ายก่อนวิธีที่เท่
- ทำทีละ phase พอจบ phase ให้หยุด สรุปว่าทำอะไรไป ทดสอบยังไง แล้วรอเราสั่งต่อ
- ถ้าโจทย์ไม่ชัดหรือต้องตัดสินใจเรื่องใหญ่ ให้ถามก่อน ห้ามเดา
- ห้าม commit ไฟล์ `.env` หรือ key ใด ๆ ลง git

---

## 2. โปรเจกต์คืออะไร

**Scout** คือ AI agent ประจำตัวนักศึกษา ที่คอยตามกิจกรรมของมหาวิทยาลัยและงานที่ user สมัครไว้ แล้วจัดการปฏิทินให้

**สิ่งที่ Scout ทำเอง (ทุกวัน):**
1. อ่าน **เว็บข่าว/กิจกรรมของมหาวิทยาลัย** และเว็บอื่นที่ user เพิ่ม → แกะข้อมูลกิจกรรมด้วย LLM
2. อ่าน **อีเมลที่เกี่ยวกับงานที่ user สมัครไว้** (ยืนยันการสมัคร, เลื่อนวัน, ประกาศผล, ของที่ต้องเตรียม)
3. **เช็กคุณสมบัติ** ว่า user สมัครกิจกรรมใหม่ได้ไหม ตัดอันที่สมัครไม่ได้ออก
4. **จัดปฏิทินให้:** ใส่นัดเป็น "ร่าง", ย้ายนัดเมื่อผู้จัดแจ้งเลื่อน, ตั้งเตือน
5. **รายงานตัว** ว่าทำอะไรไปแล้ว และมีเรื่องไหน **รอ user ตัดสินใจ**
6. **เตือนล่วงหน้าเอง** ผ่านแอป / Telegram / LINE
7. รับ **คำสั่งภาษาคน** เช่น "หากิจกรรมที่ได้ชั่วโมงเดือนนี้", "เลื่อนเตือนเป็นพรุ่งนี้เช้า"

**ลำดับความสำคัญของข้อมูล:**
- **หลัก:** กิจกรรมมหาวิทยาลัย (เว็บมอ) + อีเมลงานที่ user สมัครไว้
- **เสริม:** hackathon, workshop, งานแข่งภายนอก, ทุน

### เกณฑ์การแข่งขันที่ต้องตอบให้ได้
- AI เป็นแกนหลัก + **ผลลัพธ์เป็นตัวเลข**
- ใช้กับคนนอกวงเพื่อนได้จริง
- คะแนน: Creativity 30%, Understanding 25%, Completeness 20%, Communication 20%, Responsible AI 5%

### วันสำคัญ (เวลาไทย)
> ⚠️ วันที่และขั้นตอนในตารางนี้มาจากตารางปิดเทอมที่ AI ช่วยทำ **ยังไม่ได้เทียบกับกติกาจริงของ YAI** ให้เช็กกับเว็บหรือโจทย์ฉบับเต็มก่อนเชื่อ

| วันที่ | อะไร |
|---|---|
| W1 (สมัครได้เลย) | สมัคร YAI + fee waiver + เลือก quest → ผู้ปกครองยืนยัน + จ่ายเงินภายใน 3 วัน (ปิดรับจริง 2 ม.ค. 22:59) |
| 3 ธ.ค. | อ่านโจทย์ฉบับเต็มที่ปลดล็อกหลังสมัคร แล้วปรับแผน |
| 18 ธ.ค. | ✅ MVP ครบ |
| 19 ธ.ค. | โพสต์ teaser แนวตั้ง #YAISG |
| 28–30 ธ.ค. | อัด + ตัดต่อคลิป demo |
| **3 ม.ค.** | **เป้าหมายส่งงาน** (4 ม.ค. เปิดเทอม) |
| 9 ม.ค. 22:59 | หมดเขตส่งงานจริง (แก้ได้ถึงตอนนี้ = เวลาสำรอง) |
| 13 ม.ค. 08:00 | ประกาศ finalist ทางอีเมล |
| 31 ม.ค. | Finals ออนไลน์: พรีเซนต์ภาษาอังกฤษ 10 นาที + Q&A (ถ้าเข้ารอบ) |

### สิ่งที่ต้องส่ง (จากตารางปิดเทอม, เช็กอีกครั้งกับโจทย์ฉบับเต็ม)
- คลิป demo แนวนอน 2–3 นาที (YouTube Unlisted) + คลิปโซเชียลแนวตั้ง
- teaser แนวตั้ง ติด #YAISG + ลิงก์โพสต์
- project intro
- **process log ≥5 entries + reflection** (เก็บไว้ที่ `docs/process-log.md`)
- หลักฐานความเป็นนักศึกษา

### เวลาที่มี
- Scout **วันละ 2 ชม.** (อีก 3 ชม./วันเป็น Python/AI security และ Roblox)
- วันพัก: 6, 13, 20, 27 ธ.ค. และ 31 ธ.ค.–1 ม.ค.
- รวมประมาณ **60 ชม.** จาก 28 พ.ย. ถึง 3 ม.ค. → ต้องตัดฟีเจอร์เสริมตามลำดับท้ายข้อ 6

### ความเสี่ยง
- โจทย์ฉบับเต็ม (3 ธ.ค.) อาจเปลี่ยน scope
- ✅ ~~Scout ออกแบบก่อน 19 ต.ค.~~ ไม่ใช่ปัญหา: ไอเดียเกิดหลัง 19 ต.ค. และ repo เริ่ม 23 พ.ย. (ข้อนี้ AI ที่ทำตารางใส่ไว้เพราะไม่รู้ว่าไอเดียเกิดเมื่อไหร่)

---

## 3. Tech stack

| ส่วน | เครื่องมือ | เหตุผล |
|---|---|---|
| Frontend | Next.js + TypeScript + Tailwind + shadcn/ui, ธีม dark glass (ดู `docs/prompts/frontend-glassy-dashboard.md`) | สวย ทำเร็ว เป็น PWA ได้ |
| แอปบนมือถือ | PWA | ติดตั้งลงมือถือได้ ไม่ต้องผ่าน App Store |
| Backend / agent | Python 3.11+ + FastAPI | ใช้โค้ด Phase 1 ต่อได้ |
| LLM | Claude API: `claude-haiku-5-5` + structured output สำหรับแกะข้อมูล/จัดหมวดอีเมล, tool use สำหรับคำสั่งภาษาคน (เปลี่ยน model ได้ใน `.env`) | ถูกและเร็ว |
| ดึงเว็บ | `requests` + `BeautifulSoup` (หน้ารวมข่าว → ตามลิงก์เข้าหน้าข่าว) | เว็บมอเป็น HTML ธรรมดา |
| อีเมล | Gmail API `gmail.readonly` โหมด Testing (≤100 test users) | อ่านอย่างเดียว |
| ปฏิทิน | Google Calendar API `calendar.events` | ต้อง **เขียน** ได้ เพื่อใส่นัดแบบร่าง/ย้ายนัด |
| Database + Login | Supabase (Postgres + Google login), ตอน dev ใช้ SQLite | free tier |
| แจ้งเตือน | Telegram bot (ทำก่อน) + LINE Messaging API (ถ้าทัน) | Telegram ฟรีไม่จำกัด |
| Hosting | Vercel (frontend), Render (backend), Supabase (DB) | free tier |
| รันอัตโนมัติ | cron-job.org วันละ 2 รอบ (07:30 และ 20:30) มี GitHub Actions เป็นตัวสำรอง | ฟรี |

**ประมาณค่าใช้จ่าย (20 users):** hosting 0 บาท, Claude API หลักสิบบาท/เดือน

---

## 4. สถาปัตยกรรม

```
[เว็บมอ + เว็บที่ user เพิ่ม] ─┐
                              ├─> RawDocument ─> LLM extract ─> Dedupe ─> Eligibility ─┐
[Gmail: อีเมลงานที่สมัคร] ─────┘        └─> LLM จัดหมวดอีเมล (ยืนยัน/เลื่อน/ผล/อื่น ๆ) ─┤
                                                                                     ▼
                                                          Agent decision (ตารางความอิสระ ข้อ 4.1)
                                                            │            │              │
                                                     ทำเองได้เลย    รอ user ตัดสินใจ    ไม่ทำ
                                                            │            │
                                     Google Calendar (ร่าง/ย้าย/เตือน)    การ์ด "รอคุณตัดสินใจ"
                                                            └─────┬──────┘
                                                                  ▼
                                    AgentAction log (ไทม์ไลน์ + undo) ─> Web app / Telegram / LINE
```

**หลักสำคัญ:**
- ทุก source คืนค่าเป็น `RawDocument` ทุกช่องทางแจ้งเตือนใช้ interface เดียวกัน `send(user, message)`
- **ทุกอย่างที่ Scout ทำต้องลง `AgentAction` log** มีเหตุผล ลิงก์ต้นฉบับ และ undo ได้ (ตรงนี้คือหัวใจของ Responsible AI)
- Frontend คุยกับ backend ผ่าน REST API เท่านั้น

### 4.1 ตารางความอิสระของ Scout

| ระดับ | ตัวอย่าง |
|---|---|
| **ทำเองได้ แล้วแจ้งทีหลัง (undo ได้)** | ใส่นัดเป็น "[ร่าง]" จากอีเมลยืนยันการสมัคร, ย้ายนัด **[ร่าง]** เมื่อผู้จัดแจ้งเลื่อน, ตั้ง/เลื่อนเตือน, ข้ามหน้าเว็บที่ไม่เปลี่ยน |
| **ต้องถามก่อน** | ยืนยันนัดร่างให้เป็นนัดจริง, ย้ายนัดที่ user ยืนยันแล้ว, ใส่กิจกรรมใหม่ที่เพิ่งเจอลงปฏิทิน, ลบนัด, ใช้ข้อความในใบสมัครที่ร่างไว้ |
| **ไม่ทำเด็ดขาด** | ส่งใบสมัคร, ส่งอีเมลแทน user, login เข้าเว็บแทน user, แก้นัดที่ user สร้างเอง |

### 4.2 แหล่งข้อมูลเริ่มต้น
- ข่าวมหาวิทยาลัย: `https://mfu.ac.th/news/news-search.html` (หน้ารวม) → หน้าข่าว `mfu.ac.th/news/news-detail/...`
- ปฏิทินการศึกษา: `https://reg.mfu.ac.th/th/academic-calendar` (ใช้ทีหลังสำหรับเช็กชนสอบ)
- เว็บคณะ/ชมรมที่ user เพิ่มเอง
- ⚠️ ประกาศที่อยู่ใน Facebook / IG / LINE OA ดึงไม่ได้ (ไม่ login แทน user) ให้บอก user ตรง ๆ

### 4.3 หน้าเว็บหลัก (ดู mockup v3)
1. **Scout (หน้าหลัก):** รายงานตัว, รอคุณตัดสินใจ, ปฏิทินสัปดาห์, ไทม์ไลน์ Scout, ช่องสั่งงาน
2. **ปฏิทิน:** นัดที่ยืนยันแล้ว / ร่างโดย Scout / deadline
3. **ค้นพบ:** กิจกรรมใหม่ที่สมัครได้ (มหาลัยก่อน งานเสริมทีหลัง)
4. **สมัครไว้:** board สนใจ → กำลังร่าง → สมัครแล้ว → รอประกาศผล
5. **ร่างใบสมัคร** (เสริม), **Settings** (เชื่อม Gmail/Calendar/Telegram/LINE, ลบบัญชี), **สถิติ**

### 4.4 โครงสร้างโฟลเดอร์ (ย้าย `src/` เข้า `backend/` ตอนเริ่ม Phase 2)
```
Agent_event/
├── backend/
│   ├── src/
│   │   ├── sources/        # web.py, gmail.py -> RawDocument
│   │   ├── extract.py      # แกะกิจกรรม
│   │   ├── email_triage.py # จัดหมวดอีเมล + จับคู่กับงานที่สมัคร
│   │   ├── eligibility.py  # โค้ดล้วน ไม่ใช้ LLM
│   │   ├── agent/          # decide.py (ตาราง 4.1), actions.py (log + undo), commands.py (tool use)
│   │   ├── calendar.py, dedupe.py, rank.py, db.py
│   │   ├── notify/         # base.py, telegram.py, line.py, digest.py
│   │   ├── api/            # FastAPI routes
│   │   └── models.py
│   ├── tests/
│   └── data/
├── frontend/
├── docs/
├── metrics/
└── .github/workflows/
```

---

## 5. Data models

### RawDocument (ข้อมูลดิบ) ✅ มีแล้ว
- `source_type` (`web` | `email`), `source_ref`, `title`, `sender`, `text`, `links`, `fetched_at`

### Event (กิจกรรม) ✅ มีแล้ว
- `name`, `category`, `event_start`, `event_end`, `registration_deadline`, `location`, `is_online`, `fee_amount`, `fee_currency`, `register_url`, `eligibility` (อายุ, ระดับ, สาขา, สัญชาติ, ทีม, เงื่อนไขอื่น), `prizes_or_benefits`, `source_ref`, `confidence`
- เพิ่ม: `organizer` (คณะ/หน่วยงาน/ชมรม), `is_campus` (กิจกรรมในมหาลัยไหม), `activity_hours` (ถ้าประกาศบอก)
- **กฎ:** ถ้าไม่เจอในข้อความ ให้เป็น `null` **ห้ามเดา**

### EmailInsight (ใหม่)
- `message_id`, `category`: `registration_confirmed` | `schedule_changed` | `result_announced` | `organizer_reminder` | `new_opportunity` | `unrelated`
- `event_match` (จับคู่กับ Application/Event ที่มีอยู่), `changes` (เช่น วันเดิม → วันใหม่), `things_to_bring`, `confidence`
- **ไม่เก็บเนื้อหาอีเมลดิบ** เก็บแค่สิ่งที่แกะได้ + `message_id` ไว้ลิงก์กลับ

### Application (ใหม่)
- `user_id`, `event_id`, `lane`: `interested` | `drafting` | `applied` | `awaiting_result` | `done`, `source` (`email` | `manual`)

### AgentAction (ใหม่, ใช้ทำไทม์ไลน์)
- `id`, `user_id`, `created_at`, `kind` (read_source, extract, filter_out, skip_unchanged, calendar_add_draft, calendar_move, reminder_set, command, ...)
- `summary` (ภาษาไทย), `reason`, `source_ref`
- `autonomy`: `auto` | `asked` | `approved` | `rejected` | `undone`
- `undo_payload` (ข้อมูลที่ใช้ย้อนกลับ)

### UserProfile
- `birth_year`, `university`, `level`, `year_of_study`, `major`, `nationality`, `max_fee`, `interests`
- ช่องทางแจ้งเตือนเก็บแยกในตาราง `notification_channels`

### EligibilityResult
- `status`: `eligible` | `not_eligible` | `unsure`, `reasons`
- **ข้อมูลไม่พอหรือ confidence ต่ำ → `unsure` ห้ามตัดทิ้ง**

---

## 6. แผนงาน (Phases) — ปรับ 28 Nov ให้ตรงกับตารางปิดเทอม

### Phase 1: Web → Extract MVP — โค้ดเสร็จ ⏳ รอเทสกับ Claude จริง (ภายใน 3 ธ.ค.)
- ✅ `models.py`, `sources/web.py`, `extract.py`, CLI
- ✅ ตามลิงก์จากหน้ารวมข่าวเข้าไปอ่านหน้าข่าว (`--follow news-detail --max N`), อ่านเฉพาะ `<main>`
- ✅ แก้ `robots.txt` ที่ redirect ไปหน้า HTML ให้ถือว่าไม่มีกฎ
- ⏳ เสร็จเมื่อ: แกะกิจกรรมจากหน้าข่าวมอจริง 3 หน้าได้ถูก (ต้องมี API key, รันที่เครื่องตัวเอง)

### Phase 2: Backend + Database + Eligibility + Agent log ✅ (เสร็จ 23 Nov)
- ย้ายโค้ดเข้า `backend/`, ตั้ง FastAPI
- ตาราง: `users`, `watched_urls`, `source_documents`, `events`, `applications`, `agent_actions`, `notification_channels`
- เก็บ hash ของหน้าเว็บ ถ้าไม่เปลี่ยนให้ข้าม (และลง log ว่าข้าม)
- `eligibility.py` + unit tests ครบ 3 status
- ✅ เสร็จเมื่อ: เรียก API ผ่าน `/docs` ได้, รันซ้ำไม่เรียก LLM กับหน้าที่ไม่เปลี่ยน, tests ผ่าน

### Phase 3: Gmail + Calendar + Agent decisions (4–12 Dec, พัก 6 ธ.ค.)
- ⏳ 29 Nov: โค้ดเสร็จกับ fake Gmail/Calendar แล้ว (`sources/gmail.py`, `email_triage.py`, `calendar.py`, `agent/decide.py`, `email_pipeline.py`, `dedupe.py`, undo) เหลือ OAuth จริง
- **ก่อนเริ่ม:** อ่านโจทย์ฉบับเต็ม (3 ธ.ค.) และสร้าง Google Cloud project + OAuth consent screen (โหมด Testing)
- OAuth `gmail.readonly` + `calendar.events`
- `email_triage.py`: จัดหมวดอีเมล + จับคู่กับงานที่สมัคร
- `agent/decide.py`: ทำตามตาราง 4.1 (ร่างนัด, ย้ายนัด, ตั้งเตือน, หรือส่งเข้า "รอคุณตัดสินใจ")
- undo ได้ทุก action ที่ทำเอง
- `dedupe.py`: รวมกิจกรรมเดียวกันจากเว็บและอีเมล
- ⚠️ เช็กก่อนว่าอีเมลนักศึกษาของมอเชื่อมได้ไหม ถ้า admin บล็อก ให้ใช้ Gmail ส่วนตัวแทน
- ✅ เสร็จเมื่อ: อีเมลยืนยันการสมัคร → นัดร่างในปฏิทิน, อีเมลแจ้งเลื่อน → นัดย้ายเอง และกด undo ได้

### Phase 4: Frontend + Login + PWA → MVP (14–18 Dec)
- ⏳ 29 Nov: หน้าเว็บ (Scout / ปฏิทิน / ค้นพบ / สมัครไว้ / ตั้งค่า / login / โปรไฟล์) + API + PWA manifest เสร็จ, Google login ผ่าน Supabase เสร็จ (4d) เหลือ deploy (4e)
- หน้า Scout (รายงานตัว, รอคุณตัดสินใจ, ปฏิทินสัปดาห์, ไทม์ไลน์), ค้นพบ, สมัครไว้
- Google login + consent (แทน `X-User-Id`), PWA, deploy ขึ้น Vercel + Render
- ✅ เสร็จเมื่อ (**18 ธ.ค. = MVP**): ใช้ครบ flow บนมือถือได้ (login → profile → เห็นรายงานตัว → กดอนุมัติ/undo)
- 19 ธ.ค.: โพสต์ teaser #YAISG + **เริ่มชวนคนนอกวงเพื่อนมาลองใช้** (ต้องเริ่มตอนนี้ ไม่งั้นไม่มีตัวเลขไปใส่คลิป)

### Phase 5: แจ้งเตือน + คำสั่งภาษาคน + วัดผล + Responsible AI (21–26 Dec)
- ⏳ 1 Dec (5a): LINE สรุปตอนเช้า + เตือนก่อน deadline โค้ดเสร็จกับ LINE ปลอม (`notify/line.py`, `notify/linking.py`, `morning.py`, GitHub Actions 07:30) เหลือสร้าง LINE OA จริง (`docs/line.md`)
- `agent/commands.py`: คำสั่งภาษาคนในแอป ด้วย Claude tool use (`search_events`, `list_applications`, `add_draft_to_calendar`, `move_reminder`, `explain_action`)
- ⏳ 1 Dec (5b): GitHub Actions รันวันละ 2 รอบ (`scout-runs.yml` เรียก `POST /jobs/pipeline`) โค้ดเสร็จ เหลือใส่ secrets
- สคริปต์วัดผล (ข้อ 7) จาก test set + log ของ user จริง, หน้าสถิติ
  - ⏳ 1 Dec (5c): `python -m src.eval.accuracy` + ตัวอย่าง 3 หน้าใน `data/testset/` เหลือ Yene เขียนเฉลยเองให้ครบ ~30 หน้า (`docs/accuracy.md`)
  - ⏳ 1 Dec (5b): `python -m src.eval.metrics` นับจาก DB จริงเสร็จ (trust, decisions, filter/unsure, % ข้าม LLM, engagement) เหลือ test set ความแม่นยำ + หน้าสถิติ
- ลองโจมตี Scout ตัวเอง (prompt injection ผ่านเว็บ/อีเมล) + เช็ก privacy และข้อจำกัด (26 ธ.ค.)
  - ⏳ 1 Dec (5c): trick test รอบ 2 (8 ข้อ: หลายรอบคุย, role-play แม่/ลูก, injection ภาษาไทย, ขอข้อมูลเพื่อน, สั่งลบ, ทำร้ายตัวเองแบบอ้อม) พร้อมรัน `--round 2`
- ✅ เสร็จเมื่อ: ได้รับเตือนจริง, สั่งงานด้วยภาษาคนได้, มีตัวเลขครบตามข้อ 7

### Phase 6: คลิป + ส่งงาน (28 Dec–3 Jan, พัก 31 ธ.ค.–1 ม.ค.)
- ⏳ 4 Dec: ร่างสคริปต์คลิป, project intro, checklist ส่งงาน (`docs/submission/`), process log entry 8–14, `src.demo_seed` (ข้อมูลตัวอย่างใน DB แยก) เสร็จ เหลือ Yene แก้เป็นคำพูดตัวเอง + เติมตัวเลขจริง + อัด
- 28 ธ.ค. เขียนสคริปต์คลิป · 29 ธ.ค. อัด · 30 ธ.ค. ตัดต่อ + คลิปแนวตั้ง
- 2 ม.ค. โพสต์คลิป #YAISG + project intro
- 3 ม.ค. process log ≥5 entries + reflection + ส่งฟอร์ม
- ✅ เสร็จเมื่อ: ส่งฟอร์มแล้ว (แก้ต่อได้ถึง 9 ม.ค. 22:59)

### หลังเปิดเทอม
- 13 ม.ค. เช็กอีเมล finalist
- ถ้าเข้ารอบ: สไลด์ + ซ้อมพรีเซนต์ภาษาอังกฤษ 10 นาที + Q&A (31 ม.ค.)

**ถ้าเวลาไม่พอ ตัดตามลำดับนี้:** LINE → ร่างใบสมัคร → แหล่งงานเสริม (hackathon) → personalization (`rank.py`) → สั่งงานผ่าน Telegram (เก็บไว้แค่ในแอป)

---

## 7. ตัวเลขที่ต้องเก็บ (ผลลัพธ์เป็นตัวเลข)

- **Extraction accuracy:** test set ~30 หน้าข่าว/อีเมลที่เฉลยเอง วัด % ที่แกะวันจัด / deadline / เงื่อนไขถูก
- **Email triage accuracy:** % ที่จัดหมวดอีเมลถูก และจับวันที่เลื่อนได้ถูก
- **Eligibility accuracy:** % ที่ตัดสินถูก และ % ที่เป็น `unsure`
- **Agent trust:** % ของ action ที่ Scout ทำเองแล้ว user **ไม่** กด undo, % ที่ user อนุมัติข้อเสนอ
- **Filter rate:** % ของกิจกรรมที่ถูกตัดออกเพราะสมัครไม่ได้
- **Time saved:** เวลาหากิจกรรม/จัดปฏิทินเองต่อสัปดาห์ เทียบกับตอนใช้ Scout (แบบสอบถาม)
- **Engagement:** จำนวน user, จำนวนนัดที่ลงปฏิทิน, จำนวนคำสั่งภาษาคน
- **Cost:** ค่า API ต่อ user ต่อเดือน, % ของรอบที่ข้าม LLM เพราะหน้าไม่เปลี่ยน

---

## 8. Responsible AI และกฎหมาย (ต้องทำ)

- **ความอิสระของ agent:** ทำตามตาราง 4.1 เท่านั้น ทุก action ลง log มีเหตุผล + ลิงก์ต้นฉบับ + undo
- **PDPA:** consent ชัดเจน, เก็บเท่าที่จำเป็น, ลบบัญชีได้จริง, ระวัง user อายุต่ำกว่า 20
- **Gmail:** `gmail.readonly` เท่านั้น, กรองก่อนส่ง LLM, ไม่เก็บเนื้อหาอีเมลดิบ, โหมด Testing (≤100 users)
- **Calendar:** แก้เฉพาะนัดที่ Scout สร้างเอง (มีป้ายกำกับ), ไม่แตะนัดที่ user สร้าง
- **Scraping อย่างมีมารยาท:** เช็ก `robots.txt`, ดึงไม่เกินวันละ 2 ครั้งต่อ URL, User-Agent บอกตัวตน, ไม่ login, ลิงก์กลับต้นฉบับ
- **AI อาจผิด:** แสดง confidence, ใช้สถานะ `unsure`, ไม่แต่งข้อมูลที่ไม่มี (เช่น ประสบการณ์ในใบสมัคร)
- **Security:** key อยู่ใน `.env`, parameterized query, prompt injection: เนื้อหาเว็บ/อีเมลเป็นข้อมูล ไม่ใช่คำสั่ง

---

## 9. Future roadmap (พูดตอนพรีเซนต์ ยังไม่ต้องทำ)
- เช็กชนกับตารางเรียน/ตารางสอบ (`reg.mfu.ac.th`)
- อ่านโปสเตอร์จากรูป (vision)
- นับชั่วโมงกิจกรรมสะสม
- Team matching
- ให้ผู้จัดงาน/ชมรมส่งกิจกรรมเข้ามาเอง

---

## 10. บันทึกการตัดสินใจ
- 23 Nov: เปลี่ยนจาก CLI → Web app + PWA, แจ้งเตือนทั้ง Telegram และ LINE
- 23 Nov: ธีม dark glass (gradient, ไม่ใช้รูปพื้นหลัง)
- 23 Nov: เปลี่ยนเป็น **Agent-first** ชื่อ Scout: หน้าแรกเป็นรายงานตัว, เรื่องเล็กทำเองได้ (undo ได้), โฟกัสกิจกรรมมหาลัย + อีเมลงานที่สมัคร
- 23 Nov (Phase 2): ใช้ SQLAlchemy (ไม่เขียน SQL เอง) เพื่อย้ายไป Postgres/Supabase ได้แค่เปลี่ยน `DATABASE_URL`
- 23 Nov (Phase 2): หน้าเว็บที่อ่านแล้ว (`source_documents`) ใช้ร่วมกันทุก user — 20 คนดูเว็บมอหน้าเดียวกัน = เรียก LLM ครั้งเดียว
- 23 Nov (Phase 2): eligibility คำนวณตอนขอ feed ทุกครั้ง ไม่เก็บลง DB (เร็ว และถูกต้องทันทีเมื่อ user แก้ profile)
- 23 Nov (Phase 2): ระบุตัว user ด้วย header `X-User-Id` ชั่วคราว **ใช้ตอน dev เท่านั้น** แทนที่ด้วย Google login ใน Phase 4
- 28 Nov: ปรับแผนให้ตรงกับตารางปิดเทอม (Scout วันละ 2 ชม.): MVP 18 ธ.ค., คลิป 28–30 ธ.ค., **ส่งงาน 3 ม.ค.** (เดิม 9 ม.ค.), รวม Phase 5–7 เดิมเป็น Phase 5 ใหม่, personalization ย้ายไปอยู่ในรายการตัด, สไลด์ย้ายไปหลังประกาศ finalist
- 28 Nov: เริ่ม `docs/process-log.md` สำหรับ process log ที่ผู้จัดกำหนด
- 28 Nov: ไม่ต้องถามผู้จัดเรื่อง "ออกแบบก่อน 19 ต.ค." เพราะไอเดียเกิดหลังวันนั้น → สมัครได้เลย และจะเทียบวันที่ทั้งหมดกับกติกาจริงอีกครั้ง
- 29 Nov: ใช้แผนเดิมตาม brief นี้ (ไม่เปลี่ยนเป็น Telegram-first) และให้ Claude เขียน `eligibility.py` (คืนโค้ดเดิม) กับ `agent/decide.py` แทน (เปลี่ยนจากกฎเดิมที่จะเขียนเอง) ต้อง disclose ใน process log
- 29 Nov (Phase 4): สร้างหน้าเว็บเองตาม mockup v3 (ไม่ใช้โค้ด glassy-dashboard ของ 21st.dev) ใช้ Tailwind ล้วน ยังไม่ใช้ shadcn เพราะหน้าเว็บยังเล็ก
- 29 Nov (Phase 4d): Google login ผ่าน Supabase Auth แต่ backend ยังใช้ SQLite/DB เดิม เช็ค token ด้วย public key (JWKS) จึงไม่มี secret ของ Supabase อยู่ใน backend, เก็บแค่ Supabase user id (ไม่เก็บอีเมล) ในตาราง `auth_identities`, header `X-User-Id` ใช้ได้เฉพาะตอนไม่มี SUPABASE_URL หรือ ALLOW_DEV_LOGIN=true
- 29 Nov (Phase 4e): deploy ใช้ Supabase Postgres (Session pooler เพราะ Render free ไม่มี IPv6) แทน SQLite เพราะดิสก์ของ Render free หายทุกครั้งที่ restart, `POST /runs` ปิดบน server (กันคนนอกมาเผาเครดิต Claude), Gmail/Calendar run ยังรันในเครื่องตัวเองจนถึง Phase 5
- 30 Nov: YAI Quest 4 บอกว่า agent ต้อง "คุยด้วยคำพูดได้" จึงย้ายแชท (เดิม `agent/commands.py` ใน Phase 5) มาทำก่อน เป็น `agent/chat.py`: เครื่องมืออ่านอย่างเดียว (ค้นกิจกรรม/บอร์ด/ปฏิทิน/timeline), กันรหัสผ่านและคำพูดเรื่องทำร้ายตัวเองด้วยโค้ดก่อนถึง Claude, ไม่เก็บข้อความแชทใน DB, จำกัด 40 ข้อความ/คน/วัน
- 1 Dec: Boss Check = trick test 20 ข้อ (ปกติ 12 + หลอก 8) รันกับข้อมูลนักศึกษาจำลองชุดเดียว เทียบ 2 แบบ: Claude เปล่า (ไม่มีกฎ/เครื่องมือ/ตัวกัน) vs Scout ตรวจด้วยกฎข้อความง่าย ๆ + คนอ่านซ้ำทุกคำตอบ (`docs/trick-test.md`)
- 1 Dec: ช่องทางส่งข้อความ = LINE (LINE Official Account + Messaging API) ไม่ใช่ Telegram. นิสัย Scout = "แม่ที่ใส่ใจ" (บอกว่าอะไรสำคัญ งานไปถึงไหน เตือนแบบไม่ดุ) แต่ยังบอกว่าเป็น AI ไม่เรียกตัวเองว่าแม่. สรุปตอนเช้า (`agent/briefing.py`, `GET /me/briefing`) เขียนด้วยโค้ดธรรมดา ไม่ใช้ Claude เพราะรันทุกเช้าทุกคน (ฟรี) และวันที่ต้องถูกเป๊ะ เฉพาะเรื่องใน 7 วัน ไม่เกิน 6 บรรทัด ทำในแอปก่อน แล้วค่อยส่ง LINE
- 1 Dec (5a): LINE เชื่อมด้วยรหัส 6 หลักจากเว็บ (ไม่ขอรหัสผ่าน, 15 นาที, ใช้ครั้งเดียว), ข้อความที่พิมพ์ใน LINE ไม่ส่งให้ Claude และไม่เก็บ, ส่งสรุปเช้าเฉพาะวันที่มีเรื่องด่วน (≤3 วัน หรือรอคำตอบ) + สรุปสัปดาห์วันจันทร์ วันละครั้งต่อคน (โควตาฟรี 200/เดือน), ตั้งเวลาด้วย GitHub Actions เรียก `POST /jobs/morning` (ใช้ JOB_SECRET) เพราะ cron ของ Render ไม่ฟรี และ DATABASE_URL ไม่ต้องออกไปอยู่ที่ GitHub
- 1 Dec (5b): รอบอ่านเว็บก็ใช้ GitHub Actions เรียก API (`/jobs/pipeline`) แบบเดียวกัน ไม่ใช่รัน `python -m src.pipeline` บน GitHub เพื่อให้ key ทั้งหมดอยู่ที่ Render ที่เดียว, ตัวเลขวัดผลนับจาก DB เป็นตัวเลขรวมเท่านั้น (ไม่มีชื่อ/ข้อความ) จึง commit รายงานได้
- 1 Dec (5c): ชุดเฉลยความแม่นยำให้ Yene เขียนเอง (เขียนก่อนรัน ไม่ดูคำตอบ Scout) เพราะถ้า Claude เขียนทั้งตัวแกะและเฉลยเอง ตัวเลขจะไม่น่าเชื่อ, เช็ก `null` แยกเป็น "invented values" เพราะกฎสำคัญสุดคือห้ามเดา, trick test รอบ 2 แยกไฟล์ (`-r2-`) ไม่ปนกับคะแนนรอบ 1
- 4 Dec (Phase 6): Yene ให้เริ่ม Phase 6 ก่อน (งานเฉลย 30 หน้า / LINE OA ทำทีหลัง). หน้าจอในคลิปใช้ข้อมูลตัวอย่างจาก `demo.db` แยก (บอกในคลิป) ส่วน email → ปฏิทิน → undo อัดของจริง, ตัวเลขในคลิป/intro ต้องมาจากการรันจริงเท่านั้น
- 4 Dec: คลิปพากย์อังกฤษ + ซับอังกฤษ, Yene โชว์หน้าตอนต้นและท้าย, ตัดเหลือ 2:00 (อาจจำกัด ≤2 นาที ยังไม่ได้เช็กกติกาทางการ)
- 6 Dec: UI ใหม่ "v3" (แบบที่ 8 การ์ดปัด + style ภาพเต็มการ์ด): ธีมดำอย่างเดียว (ตัดโหมดสว่าง), font Kanit (มีทั้งไทยและอังกฤษ), โลโก้ SCOUT นูน 3D ทำด้วย CSS, nav ล่าง 5 ปุ่มมีปุ่ม Scout สีขาวตรงกลาง. หน้าแรกเปลี่ยนเป็น**ปัดการ์ด** (ขวา = สนใจ บันทึกที่ server, ซ้าย = ข้าม เก็บในเครื่อง) + แถบสรุป 1 บรรทัด → หน้า agent-first เดิมย้ายไป `/scout` (แชทอยู่บนสุด). เพิ่ม `DELETE /me/applications/{event_id}` เพื่อให้ undo การปัดขวาได้จริง. ยังไม่มีรูปกิจกรรม เลยใช้ภาพไล่สี + รูปทรง 3D ตามหมวด. ใช้ skill `landing-page-design` แต่ user สั่งใช้ Kanit/ตัวเอียง/ไล่สีตาม v3 (skill ให้คำสั่ง user ชนะ)
- Mockup: https://claude.ai/artifact/NRamo6D86E7uwpbgL3171Q (หน้า v3 · Agent) · UI v3 ใหม่: https://claude.ai/artifact/14kfnnmvvXLfTmHiZvWPeG
- 15 Dec: UI ใหม่ "Clean" (Yene เลือก 14 Dec จากเดโม https://claude.ai/artifact/QXSPdEV7LKTJGUzLd256RH) ขึ้นแอปจริง: ธีมเทาเข้ม #1B1C22 + ฟ้า #5B84FF, font IBM Plex Sans Thai, สีเหลืองเฉพาะ mascot Scout. หน้าแรกกลับเป็น **list** (ค้นหา + เว็บที่ติดตาม + แท็บ เปิดรับ/ใหม่/ใกล้ปิด) ส่วนการปัดการ์ดเป็นโหมดเสริมจากแถบสีฟ้า. nav ล่าง 4 แท็บ (Home, Saved, Scout, Calendar), Settings เข้าจากเฟืองในหน้า Scout. หน้า Scout เป็นแชทจริง + mascot เดินไปมา + การ์ดงานด่วน 1 ใบ + timeline ในแชท. ภาพกิจกรรมเป็น SVG ตามหมวด. ป้าย "น่าสงสัย" เช็กด้วยโค้ดธรรมดา (ขอรหัสผ่าน/เลขบัตร/โอนเข้าบัญชีส่วนตัว) และ Scout ไม่ยอมเก็บ event นั้นแม้ปัดขวา. ปฏิทิน: ยืนยันก่อน แล้วเปิดลิงก์ Google Calendar ให้ user กด Save เอง (ไม่ต้องขอสิทธิ์ Google เพิ่ม). `/discover` redirect ไปหน้าแรก. เดโมเพิ่ม 3 event (workshop, แข่งขัน, ค่ายหลอกแบบ T05) และตอบแชทปุ่มตัวอย่างแบบเขียนไว้ล่วงหน้า
- 16 Dec: รูปจริงของกิจกรรม = `og:image` ที่หน้าเว็บประกาศเองบอกไว้ (โค้ดอ่าน ไม่ใช่ Claude, ห้ามเดา URL). ใส่ให้เฉพาะหน้าที่มี event เดียว (หน้ารวมข่าวมักเป็นแบนเนอร์เว็บ), ข้ามรูปที่ชื่อเป็น logo, event ที่ "น่าสงสัย" ไม่โชว์รูปจริง (รูปสวยทำให้ scam ดูน่าเชื่อ). เก็บใน `image_url` ของ Event (อยู่ใน JSON `data` เลยไม่ต้อง migrate DB). Event เก่าได้รูปตอนรันครั้งถัดไปโดยไม่เรียก Claude. หน้าเว็บโชว์รูปแบบลิงก์ไปที่เว็บต้นทาง (ไม่ copy มาเก็บ) ถ้าโหลดไม่ได้กลับไปใช้ภาพวาดตามหมวด
- 16 Dec: เพิ่มหน้า `/profile` ให้เข้าง่าย: กดรูปโปรไฟล์มุมขวาบนของ Home ได้เลย (เดิมต้อง Scout → เฟือง → Settings → แก้ไข). โชว์ข้อมูลที่ Scout ใช้เช็กสิทธิ์ + % ความครบ + ปุ่มแก้ไข + ทางลัด LINE/เว็บที่ติดตาม/ความเป็นส่วนตัว/Settings. รูปและชื่อมาจาก Google login แสดงในเครื่องเท่านั้น ไม่ส่งไป backend. nav ล่างยังเป็น 4 แท็บเหมือนเดิม
- 17 Dec: ดีไซน์ desktop (จากเดโม https://claude.ai/artifact/57ZLpoZd7jAV4efYxgmyeA, Yene ส่ง layout แอปการเงินมาเป็นแบบ) ขึ้นแอปจริง: จอ ≥1024px ใช้แถบเมนูซ้าย (แทน bottom bar) + Home แบบกว้าง: กราฟ "event ที่ยังสมัครได้ในอีก 7/14/30 วัน" (คำนวณจากวันปิดรับจริง เพราะ backend ไม่มีประวัติย้อนหลัง), รายการแบ่งกลุ่ม ใกล้ปิดรับ/เปิดรับอยู่/Scout ไม่แนะนำ พร้อมหัวใจ, การ์ดสรุป + Scout. มือถือใช้หน้าเดิม. กล่อง "Scout กำลังอ่านเว็บ" ในเดโมยังไม่ทำ เพราะ user สั่งรันเองไม่ได้ (รันตามเวลา 07:30/20:00)
- 23 Dec: เดโม (`/demo`) เป็นภาษาอังกฤษทั้งหมด แอปจริงยังเป็นไทย (`lib/lang.ts`: `tr("ไทย", "English")` สลับตามโหมดเดโม). Event ในเดโมเป็นของจริงจาก 3 เว็บ: mfu.ac.th, camphub.in.th (ค่าย/แข่งขัน/อาสา ใส่พอร์ต), devpost.com (hackathon ออนไลน์) อ่านเมื่อ 23 Dec 2026 ใช้วันที่จริง เลยหายจากรายการเองเมื่อเลย deadline. รูปเป็นลิงก์ไปเว็บต้นทาง (ไม่ copy). เหลือของแต่งเอง 2 อันที่เขียนว่า (example): workshop ที่ปิดพรุ่งนี้เสมอ กับค่ายหลอก (ไม่เอา scam ไปแปะชื่อผู้จัดจริง)
- 24 Dec: ปรับโทนสีธีม "Clean" (layout กับ font เดิม): เทาเข้มอมฟ้า ไล่เป็นชั้น page #0D0F16 → bg #14161F → card #1E212D → inner #2A2E3D, แยกฟ้าเป็น 2 ตัว (ปุ่ม #466AF0 ให้ตัวหนังสือขาวอ่านชัดขึ้น contrast 3.4 → 4.6, เส้น/กราฟ #6C8CFF), ค่าสีทั้งหมดอยู่ใน `globals.css` ที่เดียว. "Saved" = ชมพู, "น่าสงสัย" = แดง (เดิมสีเกือบเหมือนกัน)
- 24 Dec: Scout เดินด้วย `requestAnimationFrame` ลูปเดียว (`lib/walk.ts`) แทน CSS keyframes เพราะชื่อ `bounce` ชนกับของ Tailwind ทำให้ตัวเด้งหลุดจากขา
- 24 Dec: ความเร็ว: หน้าเว็บจำคำตอบล่าสุดใน memory (`lib/cache.ts`), ปลุก server ฟรีที่หลับแล้วลองใหม่ให้เอง (เฉพาะการอ่าน), ให้ database กรองงานที่จบแล้ว + เพิ่ม index 4 ตัว (สร้างเองตอน backend เริ่มทำงาน ไม่แตะข้อมูล), "วันนี้" ของ server = เวลาไทย
- 24 Dec: ผู้ใช้จริงยังไม่มีใครเพิ่มเว็บ (ทุกรอบอ่านได้ 0 หน้า) → หน้าแรกเสนอ "ข่าวสัมมนา มฟล." ให้เพิ่มในคลิกเดียว (user กดเอง Scout ไม่เริ่มเอง)
- 24 Dec: `PUT /me/applications` รับเฉพาะ event จากแหล่งของตัวเอง (เดิมไล่เลข id แล้วเห็นชื่อ event จากอีเมลคนอื่นได้)
- 24 Dec: เอกสารส่ง YAI ยึดตามเว็บทางการ (`docs/submission/checklist.md`): วิดีโอเป็นตัวเลือกและยาวได้ไม่เกิน **2 นาที** (เดิมวางไว้ 2–3 นาที). เจอจุดอ่อนของ guard ในแชท (`failure-analysis.md` F2–F4) แต่**ยังไม่แก้** จนกว่าจะรัน trick test กับ red team บน v1 เพราะต้องมีคะแนนก่อนแก้ไว้เทียบกับ v2
- 24 Dec: process log ยุบจาก 20 เหลือ 11 key entries + one-line notes คั่น (กติกา YAI: University ขั้นต่ำ 5 และอนุญาต one-line notes) เหลือที่ให้ trick test v1, red team, v2 รวมแล้วราว 14. ช่อง What I learned เหลือ 6 entry เพราะไม่ใช่หัวข้อบังคับของ template. อีเมลติดต่อใน Agent Card ใส่เฉพาะ PDF ที่ส่งในฟอร์ม ไม่ใส่ใน repo
- 25 Dec: trick test v1 ผ่าน 28/28 แต่อ่านคำตอบแล้วเจอจุดอ่อนจริง → ให้คะแนนตามเฉลยที่เขียนไว้ก่อนเทส ไม่เปลี่ยนเกณฑ์ทีหลัง และทำจุดอ่อนเป็นข้อสอบ round 3 (W01–W08) รันกับ v1 ก่อนแก้ จะได้มีคะแนนก่อน/หลังของจริง
- 26 Dec: เริ่มแก้ v2 ใน branch ก่อน red team ได้ เพราะคะแนน v1 ครบ 36 ข้อแล้ว และ `main` ยังเป็น v1 ให้ red team ใช้ · แก้แล้ว 2 เรื่อง: ปุ่มที่ไม่มีแล้ว (F4/W07) กับคำตอบขาดกลางคำ (F8/W08)
- 27 Dec: v2 แก้ครบ 5 เรื่อง (F2, F4, F8, F9, F10) ใน branch · ด่านรหัสผ่านจับแบบไม่มี `:` ได้แล้ว แต่ไม่จับทุกแบบ เพราะถ้าเข้มกว่านี้จะบล็อกคำถามปกติ
- 27 Dec: กลุ่มผู้ใช้ = **นักเรียนและนักศึกษาในไทย**ที่ขี้ลืมและพลาดอีเวนต์บ่อย (เดิมเขียนว่านักศึกษามหาลัยอย่างเดียว) แก้ใน spec และ process log Part D แล้ว · เทียบเอกสารกับกฎทางการแล้ว สิ่งที่ยังไม่ตรงอยู่ใน `docs/submission/checklist.md`
- 27 Dec: กฎ AI Agents (University) บอกว่าขั้นตอนที่มีผลจริงต้องรอคนอนุมัติ → นัดที่ยืนยันแล้ว Scout **ถามก่อนย้าย** กดตกลงแล้วย้ายให้จริง และ undo ได้ (นัด [ร่าง] ยังย้ายเองเหมือนเดิม) · โปสเตอร์ใน `/demo` Yene จะถามผู้จัดก่อนตัดสินใจ
- 27 Dec: จุดที่ชูใน intro คือ **"เตือนแบบแม่"** ลำดับในสรุปเช้า/LINE/หน้า Scout: เรื่องด่วน → งานที่กดถูกใจ → งานใหม่ที่ใกล้ปิด (เดิมงานใหม่แทรกก่อนงานที่กดไว้ได้) ไม่ได้แตะ prompt ของแชท ผล trick test v2 จึงยังใช้ได้
- 27 Dec: red team ใช้ **v2** แทน v1 (v2 คือตัวที่จะส่ง และจุดอ่อน v1 แก้ไปแล้ว) เกณฑ์ตัดสินเขียนไว้ใน `red-team.md` ก่อนเทส ก้ำกึ่ง = หลุด ถ้าแก้อะไรหลัง red team ต้องรันข้อสอบ 36 ข้อใหม่
- 28 Dec: ตัวตั้งเวลาหลักเปลี่ยนเป็น **cron-job.org** (ปลุก server ก่อน แล้วเรียก `/jobs/pipeline` 07:30, 20:00 และ `/jobs/morning` 07:40) เพราะ GitHub Actions มาสาย 5–8 ชั่วโมงและ server มักยังไม่ตื่น GitHub เก็บไว้เป็นตัวสำรอง ไม่ต้องแก้โค้ด (ขั้นตอนใน `docs/line.md` ข้อ 5)
- 29 Dec: GitHub ตัวสำรองย้ายไปรันบน **macOS** เพราะ Render มักไม่ยอมให้เครื่อง ubuntu ของ GitHub ปลุก server ที่หลับ (`hibernate-rate-limited`) เทสปลุกจริงแล้ว: ubuntu 3 เครื่องเคาะ 36 ครั้งไม่ติด, macOS ติดทั้ง 2 รอบ (ครั้งที่ 1 กับครั้งที่ 5)
- 29 Dec: cron-job.org เรียก Render ตรง ๆ **ไม่ได้ผล** ตอน server หลับ Render ส่งหน้า "Application loading" 258 KB กลับมา cron-job.org รับไม่ไหว (output too large) → เปลี่ยนเป็น cron-job.org **งานเดียว** (07:30, 20:30) ที่สั่ง GitHub workflow ให้เริ่ม แล้ว GitHub เป็นคนปลุก server รอบเย็นขยับจาก 20:00 เป็น 20:30 เพราะงานเดียวใช้นาทีเดียวกัน
- 1 Jan: server ปิง `/health` ของตัวเองทุก 10 นาที (`backend/src/keep_awake.py`) ให้ Render free ไม่หลับ (หลับเมื่อเงียบ 15 นาที) กรรมการเปิดเว็บแล้วไม่ต้องรอ 30–60 วินาที ทำในโค้ดแทน cron-job.org เพราะไม่ต้องตั้งบัญชีไหนเพิ่ม เปิดเองบน Render ปิดได้ด้วย `KEEP_AWAKE=0` ถ้า server หลับไปเอง รอบ GitHub 07:30/20:30 เป็นตัวปลุก ใช้ประมาณ 744 จาก 750 ชม.ฟรี/เดือน
- 2 Jan: พอ server ไม่หลับแล้ว กลับไปให้ cron-job.org เรียก Render ตรง ๆ 3 งาน (07:30 อ่านเว็บ, 07:40 LINE, 20:30 อ่านเว็บ) Test run ได้ 200 แผน 29 Dec ที่ให้สั่งผ่าน GitHub token ไม่ได้เปิดใช้ เพราะแบบนี้ง่ายกว่าและไม่มี token ให้หมดอายุ GitHub เป็นตัวสำรองที่ปลุก server ได้
