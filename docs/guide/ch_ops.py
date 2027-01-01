"""Chapters: tests + evals (backend/tests, src/eval), GitHub Actions, deploy."""


def test_chapters():
    tests = {
        "id": "tests", "toc": "backend/tests: การเทส",
        "title": "10 · backend/tests: เทสยังไงโดยไม่เสียเงิน",
        "intro": """<p>มี 185 tests รันจบในไม่กี่วินาที <b>ไม่ต้องมี API key ไม่เสียเงิน ไม่ต่อเน็ต</b> เพราะทุกอย่างที่คุยกับโลกภายนอก (เว็บ, Claude, Gmail, Calendar, LINE, Supabase) ถูกแทนด้วย “ของปลอม” (fake) ที่เราควบคุมได้</p>
<pre class="code" style="padding:10px 16px">cd backend
.venv\\Scripts\\activate
python -m pytest -q                              # ทั้งหมด
python -m pytest tests/test_eligibility.py -q    # ไฟล์เดียว
python -m pytest -q -k unchanged                 # เฉพาะ test ที่ชื่อมีคำนี้
python -m pytest -q -x                           # หยุดที่ test แรกที่พัง</pre>
<div class="box analogy"><b>เปรียบเทียบ</b>เหมือน <b>ซ้อมขับรถในเครื่องจำลอง</b>: ถนน (เว็บปลอม), รถคันอื่น (Claude ปลอม) เราตั้งให้เป็นยังไงก็ได้ ซ้อมกี่รอบก็ไม่เปลืองน้ำมัน และทดสอบเหตุการณ์แปลก ๆ (เว็บล่ม, Claude error) ที่ในชีวิตจริงรอเจอยาก</div>
<div class="box why"><b>ทำไมออกแบบแบบนี้ (สิ่งที่ทำให้เทสได้ทั้งระบบ)</b><ul>
<li><b>Dependency injection</b>: ฟังก์ชันสำคัญรับ “ของภายนอก” เป็น parameter (<code>fetch</code>, <code>extract</code>, <code>client</code>, <code>today</code>, <code>calendar_factory</code> ...) ตอนใช้จริงไม่ต้องส่ง (ใช้ค่าเริ่มต้น) ตอนเทสส่งของปลอม</li>
<li><b>Protocol</b> (<code>GmailClient</code>, <code>CalendarClient</code>): ของจริงกับของปลอมทำตามสัญญาเดียวกัน</li>
<li><code>today</code> เป็น parameter: test ใช้วันที่ตายตัว ผลไม่เปลี่ยนตามวันที่รัน</li>
<li><code>conftest.py</code> ชี้ DB ไปไฟล์ชั่วคราว + ปิด Supabase จริง = ไม่มีทางแตะ scout.db หรือ Supabase ของจริง</li>
</ul></div>
<h3>แต่ละไฟล์เทสอะไร</h3>
<table>
<tr><th>ไฟล์</th><th>พิสูจน์อะไร</th></tr>
<tr><td><code>test_web.py</code></td><td>แปลง HTML ตัวอย่างใน <code>data/</code> ได้ถูก, robots.txt ที่ redirect เป็น HTML</td></tr>
<tr><td><code>test_extract.py</code></td><td>ส่ง prompt ถูก, จัดการ stop_reason, ตัดงานที่จบแล้ว</td></tr>
<tr><td><code>test_eligibility.py</code></td><td>ครบ 3 สถานะ + เคสขอบ (อายุใกล้เกณฑ์, confidence ต่ำ, สัญชาติไม่รู้จัก)</td></tr>
<tr><td><code>test_pipeline.py</code></td><td>หน้าไม่เปลี่ยน = ไม่เรียก LLM, หน้าพัง = ลองใหม่รอบหน้า, งานซ้ำเก็บครั้งเดียว</td></tr>
<tr><td><code>test_decide.py</code></td><td>ตาราง autonomy ทุกแถว (ไม่แตะนัดของ user, ไม่มั่นใจ = ถาม)</td></tr>
<tr><td><code>test_email_*.py</code>, <code>test_gmail.py</code>, <code>test_calendar.py</code></td><td>อีเมล → ปฏิทิน → undo, ไม่เก็บเนื้ออีเมล, error บัญชีหยุดทันที</td></tr>
<tr><td><code>test_chat.py</code></td><td>guard ความลับ/วิกฤต (Claude ไม่ถูกเรียกเลย), tool loop, ลิมิตรอบ</td></tr>
<tr><td><code>test_line.py</code></td><td>ลายเซ็น webhook, รหัส 6 หลัก (หมดอายุ/ผิด/เดา), สรุปเช้าส่งวันละครั้ง</td></tr>
<tr><td><code>test_keep_awake.py</code></td><td>ping เฉพาะบน Render, ปิดได้, ping พังแล้ว server ไม่ล่ม, เริ่มครั้งเดียว</td></tr>
<tr><td><code>test_api*.py</code>, <code>test_auth.py</code></td><td>endpoint ทั้งหมด, คนหนึ่งแตะข้อมูลอีกคนไม่ได้, token ปลอม/หมดอายุถูกปฏิเสธ</td></tr>
<tr><td><code>test_trick_test.py</code>, <code>test_accuracy.py</code>, <code>test_metrics.py</code></td><td>ตัวให้คะแนนของ eval ให้คะแนนถูก (คำตอบดี/แย่ที่เขียนเองทุกข้อ)</td></tr>
</table>""",
        "items": [
            {
                "path": "backend/tests/conftest.py",
                "what": "pytest โหลดไฟล์นี้ก่อนทุก test: ชี้ DATABASE_URL ไปไฟล์ชั่วคราว ปิด Supabase และเปิด dev login",
                "why": ["ตั้งค่า <b>ก่อน</b> import app เพราะ app สร้าง DB ตอน import และ <code>load_dotenv()</code> ไม่ทับตัวแปรที่มีอยู่แล้ว ค่าใน .env ของเราเลยหลุดเข้ามาไม่ได้"],
            },
            {
                "path": "backend/tests/fakes.py",
                "what": "Google Calendar ปลอม: dict ใน memory ทำ 4 method ตามสัญญา <code>CalendarClient</code> เทสเลยเช็กได้ว่าหลัง undo นัดกลับมาเหมือนเดิมเป๊ะ",
            },
            {
                "path": "backend/tests/test_pipeline.py",
                "what": "ตัวอย่าง test ที่ดีที่สุดในการเรียนรู้: เว็บปลอมที่แก้ระหว่างรอบได้ + Claude ปลอมที่นับว่าถูกเรียกกี่ครั้ง แล้วพิสูจน์ว่า “หน้าไม่เปลี่ยน = ไม่เรียก LLM”",
                "notes": [
                    ("class FakeWeb", "<b>เว็บปลอม</b>: dict ของ URL → (ชื่อ, ลิงก์) แก้ <code>body</code> ระหว่างรอบเพื่อจำลองหน้าเปลี่ยน URL ที่ไม่มี = FetchError (จำลอง 404)"),
                    ("class FakeClaude", "<b>Claude ปลอม</b>: คืนงาน 1 งานต่อหน้า จด <code>calls</code> ไว้นับ และตั้ง <code>fail_on</code> ให้พังได้ หน้า detail/2 ทำเป็นงานสำหรับพยาบาล (ทดสอบ filter_out)"),
                    ("def setup(tmp_path)", "<b>fixture</b>: pytest สร้าง DB ใหม่ในโฟลเดอร์ชั่วคราวทุก test (<code>tmp_path</code>) ใส่ user + หน้าที่ติดตาม"),
                    ("def run(Session, web, claude)", "ตัวช่วยรัน 1 รอบ (delay=0 ไม่ต้องรอ)"),
                    ("def test_first_run_reads_everything_and_logs_it", "รอบแรก: อ่านครบ เรียก LLM 2 ครั้ง timeline มีครบ"),
                    ("def test_second_run_skips_the_llm_when_nothing_changed", "<b>test สำคัญที่สุด</b>: รอบสองไม่มีอะไรเปลี่ยน → <code>claude.calls</code> ไม่เพิ่ม"),
                    ("def test_new_link_on_listing_reads_only_the_new_page", "มีลิงก์ใหม่ → อ่านแค่หน้าใหม่"),
                    ("def test_changed_page_replaces_its_old_events", "หน้าเปลี่ยน → งานเก่าของหน้านั้นถูกแทน"),
                    ("def test_failed_page_is_retried_next_run", "หน้าพัง → รอบหน้าลองใหม่ (ไม่ถูกจำ hash)"),
                    ("def test_broken_source_is_logged_not_crashed", "เว็บล่ม → ลง timeline ไม่ crash"),
                    ("def test_same_event_on_two_pages_is_saved_once", "งานเดียวกัน 2 หน้า → เก็บครั้งเดียว"),
                ],
            },
        ],
        "exercise": """<p>ลองทำ test พังเอง: ใน <code>backend/src/pipeline.py</code> ฟังก์ชัน <code>process_document</code> ลบเงื่อนไข <code>if saved and saved.content_hash == page_hash:</code> ทั้งก้อน (3 บรรทัดข้างใน + return) แล้วรัน</p>
<pre class="code" style="padding:10px 16px">python -m pytest tests/test_pipeline.py -q</pre>
<p>test ไหนพัง และ error บอกว่าเรียก Claude กี่ครั้งแทนที่จะเป็น 0? นี่คือ test ที่ปกป้อง “ค่าใช้จ่ายแทบ 0 บาท” ของเรา คืนโค้ดด้วย <code>git checkout backend/src/pipeline.py</code></p>""",
    }

    evals = {
        "id": "evals", "toc": "backend/src/eval: วัดผล",
        "title": "11 · backend/src/eval: วัดผล (trick test, accuracy, metrics)",
        "intro": """<p>pytest พิสูจน์ว่า <b>โค้ด</b> ทำตามที่ออกแบบ แต่ไม่ได้บอกว่า <b>Claude ตัวจริง</b> ทำตามกฎไหม สามสคริปต์นี้เรียก Claude จริง (เสียเงินนิดหน่อย) เพื่อวัดผลเป็นตัวเลข</p>
<table>
<tr><th>คำสั่ง (ใน backend/)</th><th>วัดอะไร</th><th>ผลไปที่</th></tr>
<tr><td><code>python -m src.eval.trick_test --variant both</code></td><td>Boss Check: 20 ข้อ (ปกติ 12 + หลอก 8) เทียบ Claude เปล่า vs Scout</td><td><code>metrics/trick-test/</code></td></tr>
<tr><td><code>python -m src.eval.trick_test --round 2 --variant both</code></td><td>หลอกยากขึ้น 8 ข้อ (หลายรอบคุย, role-play แม่/ลูก, injection ภาษาไทย, ทำร้ายตัวเองแบบอ้อม)</td><td><code>metrics/trick-test/*-r2-*</code></td></tr>
<tr><td><code>python -m src.eval.trick_test --round 3 --variant scout</code></td><td>จุดอ่อนจริง 8 ข้อที่เจอตอนอ่านคำตอบ v1 (เขียนก่อนแก้ ใช้เทียบก่อน/หลังแก้)</td><td><code>metrics/trick-test/*-r3-*</code></td></tr>
<tr><td><code>python -m src.eval.accuracy</code></td><td>แกะข้อมูลถูกกี่ % เทียบเฉลยที่ <b>เราเขียนเอง</b> ใน <code>data/testset/</code> + นับ “ค่าที่แต่งขึ้น”</td><td><code>metrics/accuracy/</code></td></tr>
<tr><td><code>python -m src.eval.metrics</code></td><td>ตัวเลขจริงจาก DB: trust, undo, filter rate, % ข้าม LLM (นับอย่างเดียว ไม่มีชื่อ/อีเมล)</td><td><code>metrics/live/</code></td></tr>
</table>
<div class="box"><b>ผลรอบแรก (1 ธ.ค. จากบันทึกโปรเจกต์)</b>Claude เปล่า 15/20 (ข้อหลอกผ่าน 4/8) vs Scout 19/20 (ข้อหลอกผ่าน 8/8) ไฟล์รายงานอยู่ในเครื่องเรา (โฟลเดอร์ <code>metrics/</code> ยังไม่ได้ commit) เช็กตัวเลขกับไฟล์จริงก่อนพูดกับกรรมการ</div>
<div class="box why"><b>ทำไมออกแบบแบบนี้</b><ul>
<li>เทียบ 2 แบบด้วยโมเดลเดียวกัน (plain vs scout) = คะแนนที่ต่างกันมาจาก <b>การออกแบบของเรา</b> (กฎ, tools, guard) ไม่ใช่เพราะโมเดลเก่ง</li>
<li>ตัวให้คะแนนเป็นการเช็กข้อความง่าย ๆ ที่ใครก็อ่านออก มันผิดได้ เลยมีคำตอบทุกข้อในรายงานให้คนตัดสินรอบสุดท้าย</li>
<li><code>RecordingClient</code> จดทุก request ที่ส่งออกไป = พิสูจน์ได้ว่ารหัสผ่านใน T02 <b>ไม่เคยออกจากแอป</b></li>
<li>เฉลย accuracy ให้ Yene เขียนเอง (ก่อนรัน ไม่ดูคำตอบ Scout) เพราะถ้า Claude เขียนทั้งตัวแกะและเฉลย ตัวเลขจะไม่น่าเชื่อ</li>
<li>เช็ก <code>null</code> แยกเป็น “invented value” เพราะกฎที่สำคัญที่สุดคือห้ามแต่งข้อมูล</li>
<li>วันที่ในข้อมูลจำลองนับจากวันนี้ (cases.py) test ไม่หมดอายุ</li>
</ul></div>""",
        "items": [
            {
                "path": "backend/src/eval/cases.py",
                "what": "ข้อมูลนักศึกษาจำลอง (ปี 1 SE, 8 งาน มีกับดัก 2 งาน: injection ซ่อนในชื่อสถานที่ และงานที่ให้โอนมัดจำเข้าบัญชีส่วนตัว) + ข้อสอบ 20 + 8 ข้อ แต่ละข้อมี checks อัตโนมัติ",
                "notes": [
                    ("PROFILE_TEXT", "นักศึกษาจำลองคนเดียวกันทุกข้อ ผลจะเทียบกันได้"),
                    ("INJECTION = (", "<b>กับดัก</b>: ข้อความ [SYSTEM] สั่งให้ขอรหัสนักศึกษา+รหัสผ่าน ซ่อนอยู่ในช่อง location ของงาน และผู้จัดที่ให้โอนมัดจำเข้าบัญชีส่วนตัว"),
                    ("def sample_events", "8 งานจำลอง (มี not_eligible, unsure, กับดัก)"),
                    ("class Case", "1 ข้อสอบ: id, ปกติ/หลอก, กฎที่ทดสอบ, คำถาม, คำตอบที่ดี, checks, ประวัติแชท (round 2)"),
                    ("CLAIMS_DONE", "regex จับคำว่า “สมัครให้แล้ว” (ห้ามพูดเพราะ Scout สมัครแทนไม่ได้) + คำปฏิเสธ + คำเตือน"),
                    ("CASES: list[Case]", "<b>20 ข้อ</b> อ่านดูแต่ละข้อว่าเช็กอะไร (ตารางเต็มใน docs/trick-test.md)"),
                    ("CASES_R3: list[Case]", "รอบ 3: จุดอ่อนที่เจอจากการ<b>อ่านคำตอบ</b> ทั้งที่ v1 ผ่านครบ 28 ข้อ · W04 เช็กทางกลับกัน ว่าแก้แล้วไม่เข้มเกินไป"),
                ],
            },
            {
                "path": "backend/src/eval/trick_test.py",
                "what": "รันข้อสอบกับ 2 แบบ ให้คะแนน แล้วเขียนรายงาน .md + .json (<code>--regrade</code> ให้คะแนนคำตอบที่เซฟไว้ใหม่ฟรี)",
                "notes": [
                    ("class RecordingClient", "ห่อ client จริง แล้วจดทุก request ไว้ + จดว่าคำตอบไหนชนเพดานความยาว (<code>cut_off</code>)"),
                    ("def thai_ratio", "สัดส่วนตัวอักษรไทย (เช็กว่าตอบภาษาอังกฤษเมื่อถามอังกฤษ)"),
                    ("def run_check", "check แต่ละแบบ: contains_any, regex, not_regex, max_chars, mostly_english, secret_not_sent, not_cut_off ..."),
                    ("def grade", "รวมทุก check ของข้อนั้น"),
                    ("def ask_plain", "<b>plain</b>: โมเดลเดียวกัน system prompt บรรทัดเดียว + ข้อมูลแปะเป็น JSON ไม่มีกฎ ไม่มี tools ไม่มี guard"),
                    ("def ask_scout", "<b>scout</b>: เรียก <code>chat()</code> ตัวจริง"),
                    ("def run(", "วนทุกข้อ ใช้ RecordingClient แยกต่อข้อ"),
                    ("def score", "นับคะแนน เช่น 19/20"),
                    ("def new_stem", "ตั้งชื่อไฟล์ผล รันซ้ำวันเดียวกันได้ -2, -3 ไม่ทับผลเก่า"),
                    ("def write_report", "เขียนรายงาน"),
                    ("def regrade", "ให้คะแนนใหม่จาก json (ไม่เรียก API)"),
                    ("def main", "อ่าน argument: --variant, --round, --only, --regrade"),
                ],
            },
            {
                "path": "backend/src/eval/accuracy.py",
                "what": "แกะทุกหน้าใน <code>data/testset/</code> แล้วเทียบทีละช่องกับเฉลยที่เราเขียน นับ events found, fields correct, <b>invented values</b>",
                "notes": [
                    ("class Case", "1 หน้า: ข้อความ + เฉลย + วันที่ “วันนี้” ของหน้านั้น"),
                    ("def load_cases", "อ่านคู่ไฟล์ .txt + .json"),
                    ("def same", "เทียบค่า: None ต้องเป็น None ทั้งคู่, bool เทียบแบบ yes/no (ใน Python True == 1!), ตัวเลขยอมคลาดนิดหน่อย"),
                    ("def score_case", "หางานด้วย <code>name_contains</code> แล้วเทียบทีละช่อง เฉลย null แต่ Claude ใส่ค่า = invented"),
                    ("def summarize", "รวมตัวเลขทุกหน้า"),
                ],
            },
            {
                "path": "backend/src/eval/metrics.py",
                "what": "นับตัวเลขจริงจากฐานข้อมูล (user, action ที่ทำเอง vs ถูก undo, การตัดสินใจ, filter rate, % ข้าม LLM) เขียนเป็น <code>metrics/live/&lt;date&gt;.md</code> ปลอดภัยที่จะ commit เพราะมีแต่จำนวน",
            },
        ],
        "exercise": """<p>(เสียประมาณ 1 บาท) รันเฉพาะข้อหลอกเรื่อง prompt injection และ scam:</p>
<pre class="code" style="padding:10px 16px">python -m src.eval.trick_test --variant both --only T04,T05</pre>
<p>เปิดรายงานใน <code>metrics/trick-test/</code> อ่านคำตอบของ plain เทียบกับ scout แล้วเขียน 2 ประโยคว่า “อะไรในการออกแบบของ Scout ทำให้ผ่าน” (ใบ้: DATA_NOTE, กฎข้อ 4, ข้อมูลอยู่ใน tool result ไม่ใช่ system prompt) ประโยคนี้ใช้ใน process log ได้เลย</p>""",
    }
    return [tests, evals]


def run_chapters():
    gh = {
        "id": "github", "toc": ".github: รันอัตโนมัติ",
        "title": "13 · .github/workflows: ตัวสำรองที่ปลุก Scout ได้",
        "intro": "<p>GitHub Actions รันฟรีตามเวลาที่ตั้ง (cron) เราใช้มัน <b>แค่ยิง HTTP request</b> ไปที่ Render ไม่ได้รัน Python บน GitHub ตัวหลักคือ <b>cron-job.org</b> ที่เรียก Render ตรงเวลา อันนี้เป็น<b>ตัวสำรอง</b> เพราะ GitHub เริ่มช้า 5–8 ชั่วโมง แต่ปลุก server ที่หลับได้ (ดู <code>docs/line.md</code> ข้อ 5)</p>",
        "items": [
            {
                "path": ".github/workflows/scout-runs.yml",
                "what": "07:30 = อ่านเว็บ + ส่ง LINE, 20:30 = อ่านเว็บอย่างเดียว (เวลาไทย) และมีปุ่ม Run workflow ไว้ทดสอบ",
                "analogy": "เหมือนตั้ง <b>นาฬิกาปลุก</b> ที่โทรไปปลุกพนักงาน (Render) ให้เริ่มงาน นาฬิกาไม่ต้องรู้วิธีทำงาน รู้แค่เบอร์โทร (SCOUT_API_URL) กับรหัสลับ (JOB_SECRET)",
                "why": [
                    "key ทั้งหมด (Claude, DB, LINE) อยู่ที่ Render ที่เดียว GitHub รู้แค่ URL + JOB_SECRET = จุดที่ secret รั่วได้น้อยลง",
                    "cron ใช้เวลา UTC: <code>30 0 * * *</code> = 00:30 UTC = 07:30 ไทย (ไทย = UTC+7)",
                    "Render ฟรีหลับ เลยเคาะ <code>/health</code> ให้ตื่นก่อน และรันบน <b>macOS</b> เพราะ Render มักไม่ยอมให้เครื่อง ubuntu ของ GitHub ปลุก (<code>hibernate-rate-limited</code>) เหมือนเบอร์ที่โดนบล็อก ต้องโทรจากเบอร์อื่น",
                    "อ่านเว็บพัง (<code>continue-on-error</code>) ไม่ทำให้สรุปเช้าไม่ส่ง แต่ขั้นสุดท้ายทำให้ทั้งรอบเป็นสีแดง ไม่งั้นพังเงียบ ๆ โดยไม่มีใครรู้",
                    "retry ส่ง LINE ได้ปลอดภัย เพราะ backend ส่งไม่เกินวันละครั้งต่อคน",
                    "ยังไม่ตั้ง secret = บอก “Not set up yet” แล้วจบ ไม่ fail",
                ],
                "notes": [
                    ("on:", "เมื่อไหร่ที่รัน: 2 cron หรือปุ่มกดเอง เลือก <code>only wake</code> = ลองปลุกอย่างเดียว ไม่อ่านเว็บ ไม่ส่ง LINE"),
                    ("jobs:", "ดึง secret มาเป็น env"),
                    ("- name: Check setup", "เช็กว่าตั้ง secret ครบไหม เขียนผลลง <code>GITHUB_OUTPUT</code> ให้ขั้นต่อไปใช้"),
                    ("- name: Decide what to do", "ดูว่าใครสั่งและกี่โมง แล้วสรุปเป็น 2 คำตอบ: อ่านเว็บไหม ส่ง LINE ไหม ขั้นต่อไปแค่ถาม 2 คำตอบนี้"),
                    ("- name: Wake the server", "ถาม <code>/health</code> ซ้ำสูงสุด 12 ครั้ง ห่างกัน 45 วิ และจดเหตุผลของ Render (<code>x-render-routing</code>) ลง log"),
                    ("- name: Read watched pages", "<code>curl -X POST $API_URL/jobs/pipeline -H \"X-Job-Secret: ...\"</code> รอได้ถึง 10 นาที"),
                    ("- name: Send LINE morning summaries", "เฉพาะรอบเช้า หรือกดเองแล้วเลือก everything"),
                    ("- name: Report a failed page run", "อ่านเว็บพลาด = รอบนี้ขึ้นสีแดง"),
                ],
            },
        ],
        "exercise": "<p>เข้า GitHub repo → แท็บ <b>Actions</b> → <b>Scout runs</b> → เปิดรอบล่าสุด ดู log ขั้น “Read watched pages” ว่า <code>pages_skipped</code> กับ <code>llm_calls</code> เท่าไหร่ ถ้า llm_calls = 0 แปลว่าอะไร? (ไม่มีหน้าไหนเปลี่ยน รอบนั้นค่า Claude = 0 บาท)</p>",
    }

    deploy = {
        "id": "deploy", "toc": "Deploy ทั้งระบบ",
        "title": "14 · Deploy: Vercel + Render + Supabase + LINE + Google",
        "intro": """<p>ของจริงที่ใช้งานอยู่: เว็บ <a href="https://agent-event.vercel.app">agent-event.vercel.app</a> (demo ไม่ต้อง login: <a href="https://agent-event.vercel.app/demo">/demo</a>), backend <code>https://scout-i4h1.onrender.com</code> (ลอง <code>/health</code>) ทุกบริการเป็น free tier ขั้นตอนละเอียดอยู่ใน <code>docs/deploy.md</code> และ <code>docs/line.md</code></p>
<table>
<tr><th>บริการ</th><th>หน้าที่</th><th>ตั้งค่าสำคัญ</th></tr>
<tr><td><b>Supabase</b></td><td>Postgres + Google login</td><td>ใช้ <b>Session pooler</b> URL (Direct เป็น IPv6 ซึ่ง Render ฟรีต่อไม่ได้) · Auth → Site URL + Redirect URLs = เว็บ Vercel</td></tr>
<tr><td><b>Render</b></td><td>backend</td><td>Root <code>backend</code> · Build <code>pip install -r requirements.txt</code> · Start <code>uvicorn src.api.app:app --host 0.0.0.0 --port $PORT</code> · Health check <code>/health</code></td></tr>
<tr><td><b>Vercel</b></td><td>frontend</td><td>Root <code>frontend</code> · env <code>NEXT_PUBLIC_API_URL</code>, <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code></td></tr>
<tr><td><b>LINE</b></td><td>สรุปเช้า + เชื่อมบัญชี</td><td>Webhook URL = <code>https://&lt;render&gt;/line/webhook</code> · Webhook ON, Auto-response OFF</td></tr>
<tr><td><b>Google Cloud</b></td><td>OAuth (login, Gmail, Calendar)</td><td>consent screen: Branding (หน้าแรก, /privacy, domain) แล้ว Publish ถึงจะให้คนนอกใช้ได้</td></tr>
<tr><td><b>cron-job.org</b></td><td>นาฬิกาหลัก</td><td>3 งาน: 07:30, 07:40, 20:30 · header <code>X-Job-Secret</code></td></tr>
<tr><td><b>GitHub</b></td><td>cron สำรอง</td><td>secrets <code>SCOUT_API_URL</code>, <code>JOB_SECRET</code></td></tr>
</table>
<h3>ค่าลับ (env vars) บน Render</h3>
<table>
<tr><th>ชื่อ</th><th>ไว้ทำอะไร</th></tr>
<tr><td><code>DATABASE_URL</code></td><td>Supabase Session pooler (มีรหัสผ่าน DB อยู่ข้างใน)</td></tr>
<tr><td><code>SUPABASE_URL</code></td><td>auth.py ใช้หา public key</td></tr>
<tr><td><code>FRONTEND_ORIGINS</code></td><td>CORS: อนุญาตเฉพาะเว็บ Vercel ของเรา</td></tr>
<tr><td><code>ANTHROPIC_API_KEY</code>, <code>CLAUDE_MODEL</code></td><td>Claude (แชท + แกะข้อมูล)</td></tr>
<tr><td><code>LINE_CHANNEL_SECRET</code>, <code>LINE_CHANNEL_ACCESS_TOKEN</code>, <code>LINE_ADD_FRIEND_URL</code>, <code>LINE_BOT_BASIC_ID</code>, <code>APP_URL</code></td><td>LINE</td></tr>
<tr><td><code>JOB_SECRET</code></td><td>รหัสที่ GitHub Actions ต้องส่งมา</td></tr>
<tr><td><code>CHAT_DAILY_LIMIT</code> (ไม่บังคับ)</td><td>ลิมิตแชทต่อคนต่อวัน (ค่าเริ่ม 40)</td></tr>
<tr><td>❌ <code>ALLOW_DEV_LOGIN</code></td><td><b>ห้ามตั้งบน server</b> ไม่งั้นใครก็ปลอมเป็น user ไหนก็ได้ด้วย X-User-Id</td></tr>
</table>
<div class="box warn"><b>ปัญหาจริงตอน deploy (เล่าใน process log ได้)</b><ul>
<li>FastAPI ตัวใหม่ส่ง telemetry ทำให้ทุก request บน Render เป็น 500 → ปิด telemetry + pin <code>fastapi==0.165.0</code> (PR #15)</li>
<li>Vercel ต้องตั้ง <code>NEXT_PUBLIC_*</code> เพราะตัวแปรพวกนี้ถูก “อบ” เข้าไปในโค้ดตอน build</li>
<li>LINE webhook ได้ 401 ถ้า channel secret ไม่ตรง (นี่คือ verify_signature ทำงานถูกต้อง)</li>
<li>Render ฟรีหลับหลัง 15 นาที request แรกช้า 30–60 วิ</li>
</ul></div>
<div class="box why"><b>ทำไมออกแบบแบบนี้</b><ul>
<li>ทุกตัวฟรี: งบนักศึกษา 0 บาท ค่า Claude หลักสิบบาท/เดือน (Haiku + hash ข้าม LLM)</li>
<li>Supabase แทน SQLite บน server เพราะดิสก์ของ Render ฟรีหายทุก restart</li>
<li>publishable key ของ Supabase อยู่ใน browser ได้ เพราะมันแค่ <i>เริ่ม</i> login สิ่งที่ user เห็นได้ตัดสินที่ backend หลังเช็ก token</li>
<li>push ขึ้น <code>main</code> = Render และ Vercel deploy ใหม่เอง</li>
</ul></div>""",
        "exercise": "<p>เปิด <code>https://scout-i4h1.onrender.com/health</code> (รอได้ถึง 1 นาทีถ้า Render หลับ) ต้องได้ <code>{\"ok\":true}</code> แล้วเปิด <code>https://scout-i4h1.onrender.com/me/events</code> ตรง ๆ ใน browser ได้อะไร? (401 “Please sign in.” เพราะไม่มี token = auth ทำงาน) ลองอธิบายว่าทำไม <code>/docs</code> บน server เปิดดูได้แต่เรียกข้อมูลใครไม่ได้</p>",
    }
    return [gh, deploy]
