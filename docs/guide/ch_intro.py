"""Chapters 0-3: what Scout is, the one big diagram, one event's journey, the repo map."""

DIAGRAM = """
<div class="diagram"><svg viewBox="0 0 1000 640" xmlns="http://www.w3.org/2000/svg" font-family="Kanit, sans-serif" font-size="14">
<defs>
 <marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffb37a"/></marker>
 <marker id="b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#3ad6b5"/></marker>
</defs>
<style>
 .bx{fill:#1f1c19;stroke:#4a433c;stroke-width:1.5}
 .big{fill:#14120f;stroke:#ffb37a;stroke-width:1.5;stroke-dasharray:6 4}
 .ext{fill:#1a1726;stroke:#9b8cff;stroke-width:1.5}
 .t{fill:#ece6de}.s{fill:#9a9187;font-size:12px}.h{fill:#f5d06a;font-weight:600}
 .l{stroke:#ffb37a;stroke-width:1.6;fill:none;marker-end:url(#a)}
 .g{stroke:#3ad6b5;stroke-width:1.6;fill:none;marker-end:url(#b)}
</style>
<!-- sources -->
<text x="20" y="28" class="h">แหล่งข้อมูล</text>
<rect x="20" y="44" width="190" height="62" rx="12" class="bx"/><text x="34" y="70" class="t">เว็บข่าว MFU + เว็บที่ user เพิ่ม</text><text x="34" y="92" class="s">sources/web.py อ่านอย่างสุภาพ</text>
<rect x="20" y="180" width="190" height="62" rx="12" class="bx"/><text x="34" y="206" class="t">Gmail ของนักศึกษา</text><text x="34" y="228" class="s">sources/gmail.py (readonly)</text>
<rect x="20" y="330" width="190" height="62" rx="12" class="bx"/><text x="34" y="356" class="t">GitHub Actions (นาฬิกาปลุก)</text><text x="34" y="378" class="s">07:30 และ 20:30 ทุกวัน</text>
<!-- backend -->
<rect x="250" y="16" width="460" height="430" rx="20" class="big"/>
<text x="268" y="42" class="h">Backend: FastAPI บน Render (backend/src)</text>
<rect x="268" y="56" width="424" height="64" rx="12" class="bx"/><text x="282" y="82" class="t">pipeline.py: hash เช็ก → extract.py (Claude) → dedupe → บันทึก</text><text x="282" y="104" class="s">หน้าไหนไม่เปลี่ยน ข้าม ไม่เสียเงิน AI</text>
<rect x="268" y="132" width="424" height="64" rx="12" class="bx"/><text x="282" y="158" class="t">email_pipeline.py: triage (Claude) → decide.py → calendar.py</text><text x="282" y="180" class="s">ตอนนี้รันบนเครื่องเรา: python -m src.email_run</text>
<rect x="268" y="208" width="206" height="64" rx="12" class="bx"/><text x="282" y="234" class="t">eligibility.py</text><text x="282" y="256" class="s">โค้ดล้วน ไม่ใช้ AI</text>
<rect x="486" y="208" width="206" height="64" rx="12" class="bx"/><text x="500" y="234" class="t">agent/actions.py</text><text x="500" y="256" class="s">timeline + undo</text>
<rect x="268" y="284" width="206" height="64" rx="12" class="bx"/><text x="282" y="310" class="t">agent/chat.py</text><text x="282" y="332" class="s">guard โค้ด → Claude + tools</text>
<rect x="486" y="284" width="206" height="64" rx="12" class="bx"/><text x="500" y="310" class="t">briefing.py + morning.py</text><text x="500" y="332" class="s">สรุปเช้า (โค้ดล้วน)</text>
<rect x="268" y="360" width="424" height="70" rx="12" class="bx"/><text x="282" y="386" class="t">api/app.py: ประตูหน้าบ้าน (REST API) + auth.py เช็ก login</text><text x="282" y="410" class="s">/me/... สำหรับเว็บ · /jobs/... สำหรับนาฬิกาปลุก · /line/webhook สำหรับ LINE</text>
<!-- externals -->
<rect x="760" y="44" width="220" height="62" rx="12" class="ext"/><text x="774" y="70" class="t">Claude API (Haiku)</text><text x="774" y="92" class="s">อ่านเว็บ/อีเมล + แชท</text>
<rect x="760" y="140" width="220" height="62" rx="12" class="ext"/><text x="774" y="166" class="t">Supabase</text><text x="774" y="188" class="s">Postgres (ฐานข้อมูล) + Google login</text>
<rect x="760" y="236" width="220" height="62" rx="12" class="ext"/><text x="774" y="262" class="t">Google Calendar</text><text x="774" y="284" class="s">นัด [ร่าง] ที่ Scout ใส่ (undo ได้)</text>
<rect x="760" y="332" width="220" height="62" rx="12" class="ext"/><text x="774" y="358" class="t">LINE Official Account</text><text x="774" y="380" class="s">ส่งสรุปเช้า · รับรหัส 6 หลัก</text>
<!-- frontend + user -->
<rect x="250" y="500" width="460" height="110" rx="20" class="big" style="stroke:#3ad6b5"/>
<text x="268" y="528" class="h" style="fill:#3ad6b5">Frontend: Next.js บน Vercel (frontend/)</text>
<text x="268" y="552" class="t">หน้าแรก (รายการ + ปัดการ์ด) · Saved · Scout (แชท) · ปฏิทิน · ตั้งค่า</text>
<text x="268" y="576" class="s">lib/api.ts คุยกับ backend ที่เดียว · /demo ใช้ lib/demo.ts (ข้อมูลตัวอย่าง ไม่ต่อ backend)</text>
<rect x="760" y="520" width="220" height="70" rx="12" class="bx"/><text x="774" y="548" class="t">นักศึกษา (มือถือ/คอม)</text><text x="774" y="570" class="s">เปิดเว็บ + อ่าน LINE</text>
<!-- arrows -->
<path d="M210 75 L268 85" class="l"/>
<path d="M210 211 L268 164" class="l"/>
<path d="M210 361 Q235 361 250 380" class="l"/>
<path d="M692 80 L760 76" class="l"/>
<path d="M692 158 L760 92" class="l"/>
<path d="M692 395 Q730 300 760 180" class="l"/>
<path d="M692 170 Q730 200 760 262" class="l"/>
<path d="M692 316 L760 358" class="l"/>
<path d="M480 500 L480 432" class="g"/>
<path d="M760 556 L712 556" class="g"/>
<path d="M870 394 L870 520" class="l"/>
</svg></div>
"""


def chapters():
    start = {
        "id": "start", "toc": "เริ่มที่นี่",
        "title": "0 · เริ่มที่นี่",
        "intro": """
<div class="hero">
<h1>Scout ทำงานยังไง ตั้งแต่โค้ดจนถึงมือถือ</h1>
<p><b>Scout</b> คือ AI agent ที่คอยหากิจกรรมในมหาลัยให้นักศึกษา: อ่านเว็บข่าวที่เราติดตามวันละ 2 รอบ ให้ Claude แกะข้อมูลกิจกรรม
(วันจัด, deadline, ค่าสมัคร, ใครสมัครได้) แล้วใช้ <b>โค้ดธรรมดา</b> เช็กว่าเราสมัครได้ไหม โชว์เป็นการ์ดให้ปัด
อ่านอีเมลงานที่สมัครไว้แล้วจัดปฏิทินให้ (ทุกอย่างกด undo ได้) คุยด้วยภาษาคนได้ และส่งสรุปตอนเช้าทาง LINE</p>
<p>หัวใจของ Scout มีประโยคเดียว: <b>“AI อ่าน, โค้ดตัดสิน, คนเป็นคนกดยืนยัน”</b> จำประโยคนี้ไว้ เพราะแทบทุกการออกแบบในคู่มือนี้มาจากมัน</p>
</div>
<h3>อ่านคู่มือนี้ยังไง (ประมาณ 30 นาที)</h3>
<ul>
<li><b>ทางลัด 30 นาที:</b> อ่านแค่ข้อความนอกกล่องโค้ด: ภาพรวม (บทที่ 1), ตามรอย 1 กิจกรรม (บทที่ 2), แล้วแต่ละไฟล์อ่านแค่ย่อหน้าแรก + กล่อง “ทำไมออกแบบแบบนี้”</li>
<li><b>อยากลึก:</b> กด <span style="color:var(--primary)">📄 อ่านโค้ดเต็ม</span> ใต้แต่ละไฟล์ จะเห็นโค้ดจริงทุกบรรทัด ตัดเป็นช่วง ๆ มีกล่องม่วงอธิบายว่าช่วงนั้นทำอะไร</li>
<li>แต่ละบทจบด้วย <b>🛠️ ลองทำเอง</b> 1 ข้อ ทำใน PowerShell บนเครื่องเรา (ทุกคำสั่ง backend รันในโฟลเดอร์ <code>backend</code> และเปิด <code>.venv</code> ก่อน)</li>
<li>เรียงตามโฟลเดอร์ใน repo: <code>backend/src</code> → <code>backend/tests</code> → <code>frontend</code> → <code>.github</code> → deploy → ความปลอดภัย → คำถามกรรมการ → ศัพท์</li>
</ul>
<div class="box warn"><b>ความจริงที่ต้องพูดได้</b>โค้ดส่วนใหญ่ Claude Code เขียน แต่ <b>การตัดสินใจ</b> เป็นของเรา (ใช้แผนเดิม, LINE แทน Telegram, ตาราง autonomy, ให้เราเขียนเฉลย accuracy เอง ฯลฯ) คู่มือนี้มีไว้ให้เราอธิบายได้ทุกบรรทัดว่า “ทำไม” ซึ่งกรรมการให้คะแนน Understanding 25%</div>
""",
    }

    overview = {
        "id": "overview", "toc": "ภาพรวมระบบ",
        "title": "1 · ภาพรวมระบบ (แผนภาพเดียวที่ต้องจำ)",
        "intro": DIAGRAM + """
<div class="box analogy"><b>เปรียบเทียบ</b>นึกถึง Scout เป็น <b>ร้านอาหาร</b>: แหล่งข้อมูล (เว็บ, อีเมล) คือตลาดสด
<code>pipeline.py</code> คือครัวที่เอาวัตถุดิบมาทำ, Claude คือเชฟที่หั่นของเก่ง แต่บางทีก็มั่ว,
<code>eligibility.py</code> คือผู้จัดการที่เช็กใบสั่งตามกฎเป๊ะ ๆ, ฐานข้อมูล Supabase คือตู้เย็น,
<code>api/app.py</code> คือพนักงานหน้าร้านที่รับออร์เดอร์, frontend คือหน้าร้านที่ลูกค้าเห็น, cron-job.org คือนาฬิกาปลุกตอน 07:30 และ 20:30 ส่วน GitHub Actions คือคนที่เดินไปเปิดครัว
ส่วน LINE คือ delivery ที่ส่งสรุปไปถึงบ้าน</div>
<h3>4 ที่ที่โค้ดรันอยู่</h3>
<table>
<tr><th>ที่</th><th>รันอะไร</th><th>ทำไมที่นี่</th></tr>
<tr><td>Render (ฟรี)</td><td>backend FastAPI: <code>uvicorn src.api.app:app</code></td><td>รัน Python ได้, deploy เองทุกครั้งที่ push ขึ้น <code>main</code></td></tr>
<tr><td>Vercel (ฟรี)</td><td>frontend Next.js</td><td>ทีมที่สร้าง Next.js ทำเอง ตั้งค่าแทบไม่ต้องทำ</td></tr>
<tr><td>Supabase (ฟรี)</td><td>ฐานข้อมูล Postgres + Google login</td><td>ดิสก์ของ Render ฟรีหายทุกครั้งที่ restart เลยเก็บข้อมูลที่นี่แทน</td></tr>
<tr><td>เครื่องเรา</td><td><code>python -m src.email_run</code> (Gmail → Calendar)</td><td>ต้อง login Google ผ่าน browser และเก็บ <code>token.json</code> ไว้ในเครื่อง ยังไม่ย้ายขึ้น server</td></tr>
</table>
""",
    }

    trace = {
        "id": "trace", "toc": "ตามรอย 1 กิจกรรม",
        "title": "2 · ตามรอย 1 กิจกรรม: จากเว็บ MFU ถึงมือถือ",
        "intro": """
<p>สมมติคณะลงข่าว <b>“Workshop Git &amp; GitHub เบื้องต้น ปิดรับ 12 ธ.ค. 2569”</b> ในเว็บข่าว MFU มาดูว่ามันเดินทางผ่านไฟล์ไหนบ้าง</p>
<ol class="steps">
<li><b>07:30 นาฬิกาปลุกดัง</b><br>cron-job.org สั่ง GitHub Actions ให้เริ่ม แล้ว GitHub ปลุก server และยิง <code>POST /jobs/pipeline</code> ไปที่ Render พร้อม header <code>X-Job-Secret</code> (รหัสลับที่รู้กันแค่ GitHub กับ Render)
<div class="where">.github/workflows/scout-runs.yml → api/app.py <code>pipeline_job()</code> + <code>check_job_secret()</code></div></li>
<li><b>อ่านหน้ารวมข่าว</b><br>รวม URL ที่หลายคนติดตามซ้ำกันให้เหลืออันเดียว เช็ก robots.txt ส่ง User-Agent บอกว่าเราเป็นใคร แปลง HTML เป็นข้อความ (อ่านแค่ <code>&lt;main&gt;</code>)
<div class="where">pipeline.py <code>run_pipeline()</code> → sources/web.py <code>fetch_url()</code>, <code>html_to_text()</code></div></li>
<li><b>หน้าเปลี่ยนไหม?</b><br>เอาข้อความไปทำ hash (ลายนิ้วมือ) เทียบกับครั้งก่อน ถ้าเหมือนเดิม = ข้าม ไม่เรียก Claude ไม่เสียเงิน ถ้าต่าง = ตามลิงก์ที่มีคำว่า <code>news-detail</code> เข้าไปอ่านหน้าข่าว (รอ 1 วิ ระหว่างหน้า)
<div class="where">pipeline.py <code>text_hash()</code>, <code>process_source()</code> → web.py <code>find_detail_links()</code></div></li>
<li><b>Claude แกะข้อมูล</b><br>ส่งข้อความในแท็ก <code>&lt;text&gt;</code> ให้ Claude พร้อมกฎ “ไม่เจอ = null ห้ามเดา”, “2569 − 543 = 2026” ได้กลับมาเป็น JSON ตรง schema <code>Event</code> เป๊ะ (structured output) แล้วโค้ดตัดงานที่จบไปแล้วทิ้งอีกรอบ
<div class="where">extract.py <code>extract_events()</code>, <code>is_past()</code> · models.py <code>Event</code></div></li>
<li><b>ซ้ำไหม แล้วเก็บ</b><br>เทียบชื่อ (fuzzy) + วันที่กับงานจากหน้าอื่น ถ้าซ้ำก็ข้าม ไม่ซ้ำก็เก็บลงตาราง <code>events</code> แล้วเขียน timeline “อ่าน ... เจอ 1 กิจกรรม”
<div class="where">dedupe.py <code>find_duplicate()</code> → db.py <code>EventRow</code> → agent/actions.py <code>log_action()</code></div></li>
<li><b>ใครสมัครไม่ได้ บอกเขา</b><br>สำหรับแต่ละคนที่ติดตามหน้านี้ เช็ก eligibility ด้วยโค้ดล้วน ถ้า <code>not_eligible</code> ลง timeline ว่า “ตัดออก ... เพราะ ...”
<div class="where">pipeline.py <code>log_filtered()</code> → eligibility.py <code>check_eligibility()</code></div></li>
<li><b>เราเปิดแอป</b><br>หน้าแรกเรียก <code>GET /me/events</code> พร้อม token จาก Google login backend เช็ก token ด้วย public key ของ Supabase แล้วเช็ก eligibility <i>ใหม่ทุกครั้ง</i> (ถ้าเราเพิ่งแก้โปรไฟล์ ผลก็ถูกทันที) เรียงตาม deadline ใกล้สุด
<div class="where">frontend app/page.tsx → lib/api.ts → api/app.py <code>my_events()</code> + auth.py</div></li>
<li><b>ปัดขวา ♥</b><br>การ์ดใบแรกคือ Workshop Git (deadline ใกล้สุด) ปัดขวา = <code>PUT /me/applications</code> lane <code>interested</code> (ปัดซ้าย = จำไว้แค่ใน browser ไม่ส่ง server)
<div class="where">components/SwipeCard.tsx → lib/deck.ts <code>buildDeck()</code> → api/app.py <code>set_application()</code></div></li>
<li><b>เช้าวันก่อนปิดรับ: LINE เด้ง</b><br><code>POST /jobs/morning</code> สร้างสรุปด้วยโค้ดล้วน: “ปิดรับพรุ่งนี้: Workshop Git (ยังไม่ได้สมัครเลยนะ)” เป็นเรื่องด่วน (≤ 3 วัน) จึงส่ง LINE ส่งไม่เกินวันละครั้ง
<div class="where">morning.py <code>send_morning_briefings()</code> → agent/briefing.py <code>build_briefing()</code> → notify/line.py <code>push()</code></div></li>
<li><b>สมัครแล้ว อีเมลยืนยันมา</b><br>รัน <code>python -m src.email_run</code>: Claude จัดหมวดอีเมลเป็น <code>registration_confirmed</code> โค้ดจับคู่กับงานบนบอร์ด แล้ว <code>decide()</code> ตามตาราง autonomy: ใส่นัด <b>“[ร่าง] Workshop Git”</b> ในปฏิทินเอง (auto) พร้อมบันทึกวิธีย้อนกลับ ปุ่ม undo โผล่ใน timeline
<div class="where">email_pipeline.py → email_triage.py → agent/decide.py → calendar.py <code>add_draft()</code></div></li>
<li><b>ถามในแชท</b><br>“อะไรใกล้ปิดรับบ้าง?” → โค้ดเช็กก่อนว่ามีรหัสผ่าน/คำเสี่ยงไหม → Claude เรียกเครื่องมืออ่านอย่างเดียว <code>search_events</code> → ตอบพร้อมลิงก์สมัคร (แต่สมัครแทนไม่ได้)
<div class="where">lib/useChat.ts → api/app.py <code>chat_with_scout()</code> → agent/chat.py <code>chat()</code></div></li>
</ol>
""",
        "exercise": """<p>เปิด <a href="https://agent-event.vercel.app/demo">agent-event.vercel.app/demo</a> แล้วทำตามขั้น 7–8 เอง: ปัดการ์ดขวา 1 ใบ แล้วไปหน้า “สมัครไว้” ดูว่ามันไปอยู่ lane ไหน จากนั้นกลับมากดปุ่ม undo (มุมขวาบนการ์ด) แล้วถามตัวเองว่า: ในแอปจริง (ไม่ใช่ demo) ปุ่ม undo นี้เรียก endpoint อะไร? (เฉลย: <code>DELETE /me/applications/{event_id}</code> ใน <code>api/app.py</code>)</p>""",
    }

    repo = {
        "id": "repo", "toc": "แผนที่ repo",
        "title": "3 · แผนที่ repo",
        "intro": """
<pre class="code" style="padding:12px 16px">Agent_event/
├── PROJECT_BRIEF.md        แผนทั้งโปรเจกต์ + ตาราง autonomy (4.1) + บันทึกการตัดสินใจ (ข้อ 10)
├── CLAUDE.md               กฎที่ Claude Code ต้องทำตามทุกครั้ง + คำสั่งที่ใช้บ่อย
├── backend/
│   ├── requirements.txt    library Python ที่ต้องติดตั้ง
│   ├── .env.example        ตัวอย่างค่าลับ (ของจริงอยู่ใน .env ห้าม commit)
│   ├── src/
│   │   ├── models.py       รูปร่างข้อมูล (Pydantic) ใช้ทุกที่
│   │   ├── sources/        web.py, gmail.py → RawDocument
│   │   ├── extract.py      RawDocument → Event (Claude)
│   │   ├── eligibility.py  สมัครได้ไหม (โค้ดล้วน)
│   │   ├── dedupe.py       งานซ้ำไหม
│   │   ├── pipeline.py     Scout 1 รอบ (เว็บ)
│   │   ├── db.py           ตารางในฐานข้อมูล
│   │   ├── agent/          decide.py, actions.py, chat.py, briefing.py
│   │   ├── email_triage.py, email_pipeline.py, calendar.py, google_clients.py
│   │   ├── notify/         line.py, linking.py   (+ morning.py ข้างนอก)
│   │   ├── auth.py         เช็ก login token
│   │   ├── api/            app.py (ทุก endpoint), schemas.py
│   │   ├── eval/           trick test, accuracy, metrics
│   │   └── main.py, email_run.py, morning_run.py, demo_seed.py   คำสั่ง CLI
│   ├── tests/              185 tests (Claude ปลอม + DB ชั่วคราว ไม่เสียเงิน)
│   └── data/               หน้าเว็บตัวอย่าง + testset (เฉลย accuracy)
├── frontend/               Next.js: app/ (หน้า), components/, lib/
├── .github/workflows/      scout-runs.yml (นาฬิกาปลุก)
├── docs/                   deploy.md, line.md, trick-test.md, accuracy.md, process-log.md, submission/
└── metrics/                ผล trick test / accuracy / ตัวเลขจริง (สร้างตอนรัน)</pre>
<div class="box why"><b>ทำไมแยก backend กับ frontend</b><ul>
<li>คนละภาษา (Python vs TypeScript) คนละที่รัน (Render vs Vercel) แยกโฟลเดอร์ทำให้ deploy แยกกันได้ (ตั้ง Root Directory เป็น <code>backend</code> / <code>frontend</code>)</li>
<li>คุยกันผ่าน REST API อย่างเดียว ถ้าวันหนึ่งเปลี่ยนหน้าตาเว็บทั้งหมด (ซึ่งเราจะ redesign อีก) backend ไม่ต้องแตะเลย</li>
</ul></div>
""",
    }
    return [start, overview, trace, repo]
