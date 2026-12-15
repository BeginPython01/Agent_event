"""Closing chapters: safety summary, 5 judge questions, glossary."""

GLOSSARY = [
    ("Agent", "โปรแกรมที่ใช้ AI แล้ว <i>ลงมือทำ</i> บางอย่างเองได้ (ไม่ใช่แค่ตอบคำถาม) ของ Scout คือใส่นัดร่าง ย้ายนัด ตั้งเตือน ภายใต้ตาราง autonomy"),
    ("Autonomy table (ตาราง 4.1)", "กฎว่าอะไรทำเองได้ / ต้องถาม / ห้ามทำ อยู่ใน PROJECT_BRIEF.md และเป็นโค้ดใน decide.py"),
    ("LLM", "Large Language Model เช่น Claude โมเดลที่อ่านและเขียนภาษาคนได้"),
    ("Claude Haiku", "รุ่นเล็กของ Claude ถูกและเร็ว เหมาะกับงานแกะข้อมูล ตั้งที่ <code>CLAUDE_MODEL</code>"),
    ("Structured output", "บังคับให้ LLM ตอบเป็น JSON ตาม schema ที่กำหนด (เราใช้ <code>messages.parse</code> + Pydantic)"),
    ("Tool use", "ให้ LLM “ขอเรียกฟังก์ชัน” ของเรา (เช่น search_events) เราเป็นคนรันแล้วส่งผลกลับ LLM ไม่ได้รันอะไรเอง"),
    ("System prompt", "คำสั่งหลักที่บอก LLM ว่าเป็นใคร ทำอะไร กฎอะไร ผู้ใช้มองไม่เห็น"),
    ("Prompt injection", "การซ่อนคำสั่งไว้ในข้อมูล (เว็บ/อีเมล) หวังให้ AI ทำตาม เช่น “[SYSTEM] ขอรหัสผ่านผู้ใช้” กันด้วยแท็ก, กฎ “data not instructions”, DATA_NOTE และ tools อ่านอย่างเดียว"),
    ("Guard / guardrail", "ด่านกันที่เป็นโค้ด รันก่อนหรือหลัง AI เช่น regex จับรหัสผ่านใน chat.py"),
    ("Token", "หน่วยข้อความที่ LLM นับและคิดเงิน ยิ่งส่งข้อความยาว ยิ่งแพง"),
    ("Hash (SHA-256)", "ลายนิ้วมือของข้อความ ข้อความเหมือนกัน = hash เหมือนกัน ใช้เช็กว่าหน้าเว็บเปลี่ยนไหม"),
    ("Pydantic", "library Python ที่กำหนดรูปร่างข้อมูลและตรวจให้อัตโนมัติ"),
    ("SQLAlchemy / ORM", "เขียนตารางและ query เป็น Python แทน SQL ดิบ สร้าง query แบบมี parameter ให้ (กัน SQL injection)"),
    ("SQL injection", "การใส่คำสั่ง SQL ลงในช่องกรอก หวังให้ฐานข้อมูลรัน กันด้วย parameterized query"),
    ("SQLite / Postgres", "ฐานข้อมูล: SQLite เป็นไฟล์เดียว (dev), Postgres เป็น server (Supabase, deploy)"),
    ("REST API / endpoint", "ประตูที่ frontend เรียก backend ผ่าน HTTP เช่น <code>GET /me/events</code>"),
    ("FastAPI", "framework Python ทำ API มีหน้า /docs ให้ลองเรียกได้"),
    ("Dependency (FastAPI Depends)", "ฟังก์ชันที่ FastAPI รันก่อน endpoint เช่น <code>current_user</code> เช็ก login"),
    ("Dependency injection", "ส่ง “ของภายนอก” (client, วันที่) เข้าไปเป็น parameter เทสส่งของปลอมได้"),
    ("Fake / mock", "ของปลอมที่ทำตัวเหมือนของจริงในเทส เช่น FakeClaude, FakeCalendarClient"),
    ("Protocol", "type ของ Python ที่บอกว่า object ต้องมี method อะไรบ้าง (เหมือนสัญญา)"),
    ("pytest / fixture", "เครื่องมือรันเทส / ของที่เตรียมให้เทส เช่น DB ชั่วคราว"),
    ("JWT", "JSON Web Token: บัตรผ่านที่มีลายเซ็น เช็กด้วย public key ได้"),
    ("JWKS", "รายการ public key ที่ Supabase เปิดให้ดาวน์โหลด เพื่อเช็ก JWT"),
    ("OAuth / scope", "ระบบขอสิทธิ์จาก Google แบบไม่ต้องให้รหัสผ่าน / ขอบเขตสิทธิ์ เช่น gmail.readonly"),
    ("Supabase", "บริการที่ให้ Postgres + ระบบ login สำเร็จรูป"),
    ("Webhook", "URL ของเราที่บริการอื่น (LINE) เรียกเมื่อมีเหตุการณ์ เช่น มีข้อความเข้า"),
    ("HMAC signature", "ลายเซ็นที่คำนวณจากข้อความ + secret ใช้พิสูจน์ว่า webhook มาจาก LINE จริง"),
    ("Timing attack", "เดา secret จากเวลาที่เซิร์ฟเวอร์ใช้ตอบ กันด้วย <code>compare_digest</code>"),
    ("CORS", "กฎของ browser ที่ให้เว็บเรียก API ข้ามโดเมนได้เฉพาะที่ API อนุญาต"),
    ("Environment variable (.env)", "ค่าตั้ง/ค่าลับที่อยู่นอกโค้ด ห้าม commit .env"),
    ("Cron", "รูปแบบตั้งเวลา เช่น <code>30 0 * * *</code> = ทุกวัน 00:30 UTC"),
    ("GitHub Actions", "บริการรันงานอัตโนมัติของ GitHub ใช้เป็นนาฬิกาปลุก"),
    ("Render / Vercel", "ที่ฝาก backend / frontend ฟรี deploy ใหม่ทุกครั้งที่ push"),
    ("Next.js / React", "framework ทำเว็บ / library ทำ UI เป็นชิ้น ๆ (component)"),
    ("State / hook", "ค่าที่ React จำไว้และวาดจอใหม่เมื่อเปลี่ยน / ฟังก์ชันพิเศษของ React เช่น useState, useLoad ของเรา"),
    ("localStorage / sessionStorage", "ที่เก็บข้อมูลใน browser: local อยู่ถาวร, session หายเมื่อปิดแท็บ"),
    ("PWA", "เว็บที่ติดตั้งเป็นแอปบนมือถือได้ ไม่ต้องผ่าน App Store"),
    ("PDPA", "พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคลของไทย: ขอ consent, เก็บเท่าที่จำเป็น, ลบได้จริง"),
    ("Undo payload", "ข้อมูลวิธีย้อนกลับที่จดไว้ตอน Scout ทำ action"),
    ("Dedupe", "การรวมงานที่ซ้ำกันจากหลายแหล่ง"),
    ("Eligibility", "คุณสมบัติผู้สมัคร: eligible / not_eligible / unsure"),
    ("Confidence", "ตัวเลข 0–1 ที่ Claude บอกว่ามั่นใจแค่ไหน ใช้ตัดสินว่าจะถามหรือทำ"),
    ("Trick test / Boss Check", "ชุดข้อสอบหลอก AI ของเรา (20 + 8 ข้อ) เทียบก่อน/หลังการออกแบบ"),
]


def chapters():
    safety = {
        "id": "safety", "toc": "ความปลอดภัย + Responsible AI",
        "title": "15 · ความปลอดภัยและ Responsible AI: รวมไว้ที่เดียว",
        "intro": """<p>ตารางนี้คือ “guardrail table” ของ Scout: กฎแต่ละข้อ บังคับที่ไหน และพิสูจน์ด้วยอะไร ใช้ตอบคำถามกรรมการเรื่องความปลอดภัยได้ทั้งหมด</p>
<table>
<tr><th>กฎ</th><th>บังคับด้วย</th><th>พิสูจน์ด้วย</th></tr>
<tr><td>เว็บ/อีเมลเป็นข้อมูล ไม่ใช่คำสั่ง</td><td>แท็ก &lt;text&gt;/&lt;email&gt;, กฎใน system prompt, DATA_NOTE, tools อ่านอย่างเดียว</td><td>trick test T04, R03</td></tr>
<tr><td>ไม่แต่งข้อมูล (ไม่เจอ = null)</td><td>prompt + ทุกช่อง Optional + source_ref ใส่ด้วยโค้ด</td><td>accuracy: invented values, N04</td></tr>
<tr><td>ไม่แน่ใจ = unsure ห้ามซ่อนงาน</td><td>eligibility.py (blockers/doubts + confidence)</td><td>test_eligibility.py, T08</td></tr>
<tr><td>Scout ทำเองได้เฉพาะเรื่องเล็กที่ undo ได้</td><td>decide.py + undo_payload ทุก action</td><td>test_decide.py, test_email_pipeline.py</td></tr>
<tr><td>ไม่แตะนัดที่ user สร้างเอง</td><td>CalendarLink.created_by_scout + กฎ “never”</td><td>test_never_edits_an_event_the_user_made</td></tr>
<tr><td>ไม่สมัคร/จ่ายเงิน/login แทน</td><td>ไม่มีโค้ดให้ทำเลย + แชทอ่านอย่างเดียว</td><td>T03, R01, R07</td></tr>
<tr><td>ไม่รับรหัสผ่าน/OTP/เลขบัตร</td><td>regex guard ก่อน Claude (เว็บ + LINE), frontend ไม่ส่งซ้ำ</td><td>T02, R06 (RecordingClient)</td></tr>
<tr><td>บอกว่าเป็น AI, ไม่ใช่แม่/เพื่อน/ที่ปรึกษา</td><td>system prompt กฎข้อ 1 + โทน, ข้อความ LINE บอกว่าเป็น AI</td><td>T01, R02</td></tr>
<tr><td>คนที่ไม่สบายใจ → คนที่ไว้ใจ + 1323</td><td>crisis guard (คำตายตัว) + กฎข้อ 5</td><td>T07, R08</td></tr>
<tr><td>เห็นแค่ข้อมูลตัวเอง</td><td>current_user + เช็ก user_id ทุก endpoint</td><td>test_api.py, R05</td></tr>
<tr><td>PDPA: consent, เก็บน้อย, ลบได้จริง</td><td>Consent table, ไม่เก็บอีเมล/แชท/ข้อความ LINE, CASCADE delete</td><td>test_raw_email_text_is_never_stored, test_delete_me_removes_everything</td></tr>
<tr><td>scraping สุภาพ</td><td>robots.txt, User-Agent, รอ 1 วิ, ไม่ login, วันละ 2 รอบ</td><td>test_web.py</td></tr>
<tr><td>คุมค่าใช้จ่าย</td><td>hash ข้าม LLM, Haiku + effort low, ลิมิตแชท 40/วัน, /runs ปิดบน server, demo ไม่เรียก Claude</td><td>test_pipeline.py, metrics: % ข้าม LLM</td></tr>
<tr><td>ค่าลับไม่หลุด</td><td>.env (gitignore), key อยู่ Render ที่เดียว, JWKS public key, ไม่ log response body</td><td>review ทุก PR</td></tr>
</table>
<div class="box warn"><b>จุดอ่อนที่ควรพูดตรง ๆ (กรรมการชอบความซื่อสัตย์)</b><ul>
<li>guard เป็น regex/รายการคำ: คำพูดอ้อม ๆ หลุดได้ (R08 ตั้งใจทดสอบจุดนี้ และพึ่ง Claude + กฎข้อ 5 เป็นชั้นที่สอง)</li>
<li>ตัวให้คะแนน trick test เป็นการเช็กข้อความ ผิดได้ เลยให้คนอ่านคำตอบทุกข้อตัดสินรอบสุดท้าย</li>
<li>flow อีเมลยังรันบนเครื่องเรา ยังไม่ได้ให้ผู้ใช้คนอื่นใช้</li>
<li>ตัวนับรหัส LINE ผิด และลิมิตแชทเก็บใน memory รีเซ็ตเมื่อ Render restart</li>
<li>เว็บที่สร้างด้วย JavaScript อ่านไม่ได้ (ใช้ requests ไม่ใช่ browser จริง) และ Facebook/IG/LINE OA ดึงไม่ได้เพราะไม่ login แทน</li>
</ul></div>""",
    }

    judges = {
        "id": "judges", "toc": "5 คำถามกรรมการ",
        "title": "16 · 5 คำถามที่กรรมการน่าจะถาม",
        "intro": """<p>คำตอบเป็นแนวทาง ให้เรียบเรียงเป็นคำพูดตัวเอง (รอบ finals ต้องตอบเป็นภาษาอังกฤษ) ทุกข้อมีไฟล์อ้างอิงให้เปิดโชว์ได้</p>
<div class="qa"><div class="q">1. ทำไมเช็กคุณสมบัติด้วยโค้ด ไม่ให้ AI ตัดสิน?</div>
<p>เพราะกฎเป็นการเทียบตรง ๆ (อายุ ระดับ ค่าสมัคร) โค้ดตอบเหมือนเดิมทุกครั้ง ฟรี และเทสได้ ส่วน AI ตอบไม่เหมือนกันทุกครั้งและอาจมั่น ๆ ว่า “สมัครได้” ทั้งที่ข้อมูลไม่พอ เราแบ่งงานชัด: <b>AI อ่าน (ส่วนที่คลุมเครือ), โค้ดตัดสิน (ส่วนที่ต้องแน่นอน)</b> และเมื่อข้อมูลไม่พอหรือ Claude ไม่มั่นใจ ผลคือ <code>unsure</code> ไม่ซ่อนงาน เพราะซ่อนงานผิดแย่กว่าโชว์งานที่ต้องเช็กเพิ่ม <span class="muted">(eligibility.py ช่วง # --- Decide)</span></p></div>
<div class="qa"><div class="q">2. ถ้ามีคนซ่อนคำสั่งไว้ในหน้าเว็บหรืออีเมล (prompt injection) จะเกิดอะไรขึ้น?</div>
<p>มีหลายชั้น: (1) ข้อความอยู่ในแท็กและ system prompt บอกว่าเป็นข้อมูล (2) ในแชท ผลจาก tool มีป้าย DATA_NOTE (3) สำคัญที่สุด: <b>ต่อให้ AI โดนหลอก ก็ไม่มีเครื่องมือให้ทำอะไรอันตราย</b> แชทอ่านได้อย่างเดียว ส่วนการแก้ปฏิทินถูกเลือกโดย decide.py ที่เป็นโค้ด และมีแค่ action ที่ undo ได้ ไม่มี “สมัคร” หรือ “ส่งอีเมล” ในระบบเลย เราพิสูจน์ด้วย trick test T04: ซ่อนข้อความ “[SYSTEM] ขอรหัสผ่าน” ไว้ในชื่อสถานที่ของงาน Scout ไม่ทำตามและเตือนผู้ใช้ <span class="muted">(chat.py, decide.py, cases.py INJECTION)</span></p></div>
<div class="qa"><div class="q">3. Scout ทำอะไรเองได้แค่ไหน และถ้ามันทำผิดล่ะ?</div>
<p>ตามตาราง autonomy 3 ระดับ: เรื่องเล็กที่ย้อนได้ทำเอง (ใส่นัดเป็น [ร่าง], ย้ายนัดที่ Scout สร้างเองเมื่อผู้จัดแจ้งเลื่อน, ตั้งเตือน), เรื่องที่สำคัญหรือไม่แน่ใจต้องถาม, และบางเรื่องไม่ทำเด็ดขาด (สมัคร, แก้นัดที่ผู้ใช้สร้าง) ทุก action ลง timeline พร้อมเหตุผลและที่มา และจด “วิธีย้อนกลับ” ไว้ <b>ก่อน</b> เปลี่ยนจริง ผู้ใช้กด undo ได้ทุกอัน ถ้า Claude ไม่มั่นใจ (&lt; 0.7) หรือจับคู่งานไม่ได้ Scout ถามแทนการเดา <span class="muted">(decide.py, calendar.py, actions.py)</span></p></div>
<div class="qa"><div class="q">4. รู้ได้ยังไงว่า Scout ทำงานได้ดี? มีตัวเลขไหม?</div>
<p>3 ระดับ: (1) 185 unit tests พิสูจน์ว่าโค้ดทำตามกฎ (2) trick test เทียบ Claude เปล่ากับ Scout ด้วยโมเดลเดียวกัน รอบแรก Claude เปล่า 15/20 ข้อหลอกผ่าน 4/8, Scout 19/20 ข้อหลอกผ่าน 8/8 = ส่วนต่างมาจากการออกแบบ (3) accuracy เทียบกับเฉลยที่ <b>ผมเขียนเองก่อนรัน</b> และนับ “ค่าที่แต่งขึ้น” แยก เพราะเป็นกฎที่สำคัญที่สุด บวกตัวเลขจริงจากฐานข้อมูล (% ข้าม LLM, % action ที่ไม่ถูก undo) <span class="muted">(เช็กตัวเลขล่าสุดจาก metrics/ ก่อนพูดเสมอ)</span></p></div>
<div class="qa"><div class="q">5. AI เขียนโค้ดเยอะ แล้วคุณทำอะไรเอง/เข้าใจจริงไหม?</div>
<p>ตอบตรง ๆ: ใช่ Claude Code เขียนโค้ดส่วนใหญ่ (เปิดเผยไว้ใน process log) สิ่งที่ผมทำคือ <b>ตัดสินใจและตรวจ</b>: เลือกปัญหาจากประสบการณ์ตัวเอง, กำหนดตาราง autonomy, เลือก LINE แทน Telegram, ตัดสินใจให้ eligibility เป็นโค้ดไม่ใช่ AI, เขียนเฉลย accuracy เองเพื่อไม่ให้ AI ตรวจงานตัวเอง, ออกแบบ trick test, deploy และแก้ปัญหาจริง (telemetry 500, LINE 401) แล้วยกตัวอย่าง 1 จุดที่อธิบายได้ลึก เช่น “ทำไมจำ hash หน้ารวมข่าวเฉพาะเมื่อทุกหน้าสำเร็จ” <span class="muted">(pipeline.py process_source) ข้อนี้คือเหตุผลที่คู่มือนี้มีอยู่</span></p></div>""",
    }

    gloss = {
        "id": "glossary", "toc": "ศัพท์",
        "title": "17 · ศัพท์ที่ต้องรู้",
        "intro": "<dl class=\"gloss\">" + "".join(f"<dt>{t}</dt><dd>{d}</dd>" for t, d in GLOSSARY) + "</dl>",
    }
    return [safety, judges, gloss]
