"""Chapter on frontend/ (Next.js), with screenshots of every page."""


def chapters(shot):
    shots = "".join([
        shot("02-home.jpg", "หน้าแรก <code>/</code>: การ์ดปัด (นี่คือโหมด demo)"),
        shot("04-event-detail.jpg", "<code>/events/[id]</code>: รายละเอียดงาน"),
        shot("06-scout.jpg", "<code>/scout</code>: แชท + สรุปเช้า + รอตัดสินใจ + timeline (เลื่อนดูได้)"),
        shot("05-applied.jpg", "<code>/applied</code>: บอร์ดสมัครไว้"),
        shot("07-calendar.jpg", "<code>/calendar</code>: 30 วันข้างหน้า"),
        shot("03-discover.jpg", "<code>/discover</code>: รายการงานทั้งหมด + ตัวกรอง"),
        shot("08-settings.jpg", "<code>/settings</code>: โปรไฟล์, LINE, เว็บที่ติดตาม, ลบบัญชี"),
        shot("01-login.jpg", "<code>/login</code>: บอกว่า Scout ทำอะไร + consent PDPA"),
        shot("09-onboarding.jpg", "<code>/onboarding</code>: โปรไฟล์ที่ eligibility ใช้"),
        shot("10-privacy.jpg", "<code>/privacy</code>: นโยบายความเป็นส่วนตัว (ไทย + อังกฤษ)"),
    ])
    fe = {
        "id": "frontend", "toc": "frontend: หน้าเว็บ",
        "title": "12 · frontend: หน้าเว็บ (Next.js)",
        "intro": f"""<p>Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 แต่ละโฟลเดอร์ใน <code>app/</code> คือ 1 หน้า (file-based routing: <code>app/calendar/page.tsx</code> = <code>/calendar</code>) ทุกหน้าเป็น <code>"use client"</code> เพราะต้องใช้ login token และ localStorage ที่มีแค่ใน browser</p>
<div class="shots">{shots}</div>
<h3>3 ชั้นของ frontend</h3>
<table>
<tr><th>ชั้น</th><th>โฟลเดอร์</th><th>หน้าที่</th></tr>
<tr><td>หน้า</td><td><code>app/</code></td><td>วาง layout, เรียก <code>useLoad(api.xxx)</code>, ส่งต่อให้ component</td></tr>
<tr><td>ชิ้นส่วน</td><td><code>components/</code></td><td>การ์ดปัด, แชท, กรอบเมนู, การ์ด LINE, ปุ่ม/ป้ายทั่วไป</td></tr>
<tr><td>ตรรกะ</td><td><code>lib/</code></td><td>คุยกับ backend (api.ts), โหมด demo (demo.ts), กฎของการ์ด (deck.ts), ข้อความ/สีของการ์ด (eventView.ts), วันที่ภาษาไทย (format.ts), type (types.ts)</td></tr>
</table>
<div class="box why"><b>ทำไมออกแบบแบบนี้</b><ul>
<li><b>ตรรกะอยู่ใน <code>lib/</code> ไม่อยู่ใน component</b> เพราะเราจะ redesign อีกรอบ (นักออกแบบภายนอก): เปลี่ยนหน้าตาได้โดยไม่แตะกฎ</li>
<li>กฎสำคัญทั้งหมด (สมัครได้ไหม, รหัส LINE, ใครได้รับข้อความ) อยู่ที่ backend frontend แค่แสดงผล = คนแก้โค้ดใน browser ก็โกงกฎไม่ได้</li>
<li>เรียก backend ผ่าน <code>lib/api.ts</code> ที่เดียว: ที่อยู่ API + header login + แปลง error เป็นภาษาไทย อยู่จุดเดียว</li>
<li>โหมด demo ซ่อนอยู่ใน <code>request()</code> หน้าไม่รู้ด้วยซ้ำว่ากำลังใช้ข้อมูลตัวอย่าง</li>
<li>ธีมดำอย่างเดียว + font Kanit (มีทั้งไทยและอังกฤษใน family เดียว) + โลโก้ 3D ทำด้วย CSS (UI v3, 6 ธ.ค.)</li>
</ul></div>
<pre class="code" style="padding:10px 16px">cd frontend
npm install
npm run dev                                        # http://localhost:3000 (ต้องเปิด backend ด้วย หรือใช้ /demo)
npx tsc --noEmit &amp;&amp; npm run lint &amp;&amp; npm run build   # เช็กก่อนเปิด PR</pre>""",
        "items": [
            {
                "path": "frontend/lib/api.ts",
                "what": "ทุกการเรียก backend ผ่านไฟล์นี้: ใส่ที่อยู่ API, ใส่ header login (Bearer token ของ Supabase หรือ X-User-Id ตอน dev), แปลง error เป็นข้อความไทย และสลับไปใช้ demo เมื่ออยู่ในโหมดตัวอย่าง",
                "analogy": "เหมือน <b>ไปรษณีย์ประจำบ้าน</b>: ทุกจดหมายถึง backend ต้องผ่านที่นี่ จ่าหน้า (URL) แสตมป์ (token) ให้เสร็จ ถ้าส่งไม่ถึงก็เขียนโน้ตบอกเป็นภาษาไทย",
                "why": [
                    "แก้ที่อยู่ API หรือวิธี login ที่เดียว ทุกหน้าได้ผลตาม",
                    "<code>api</code> object รวมทุก endpoint มี type กำกับ (<code>request&lt;EventOut[]&gt;</code>) TypeScript ช่วยจับถ้าใช้ข้อมูลผิดรูป",
                    "204 No Content คืน undefined ไม่พยายาม parse JSON",
                    "ต่อ backend ไม่ได้ = “ต่อ backend ไม่ได้ (เปิด uvicorn อยู่ไหม?)” แทนหน้าขาวเงียบ ๆ",
                ],
                "notes": [
                    ("const API_URL", "ที่อยู่ backend จาก env (<code>NEXT_PUBLIC_*</code> ถูกอบเข้าโค้ดตอน build) ไม่มีก็ใช้ localhost"),
                    ("export function getUserId", "dev login: เก็บ user id ใน localStorage (try/catch เพราะโหมดส่วนตัวอาจบล็อก storage)"),
                    ("export interface ChatMessage", "type ของแชท ตรงกับ schemas.py ฝั่ง backend"),
                    ("export class ApiError", "error ที่มี status code หน้าอื่นเช็ก 401 แล้วพาไป login ได้"),
                    ("export async function isSignedIn", "login อยู่ไหม (demo = ถือว่า login)"),
                    ("async function authHeaders", "Supabase มี → Bearer token, ไม่มี → X-User-Id"),
                    ("async function request<T>", "<b>หัวใจ</b>: demo → ตอบจาก memory / ไม่งั้น fetch + header → ไม่ ok → อ่าน <code>detail</code> จาก FastAPI เป็นข้อความ error"),
                    ("export const api = {", "ทุก endpoint ในรูปฟังก์ชันสั้น ๆ <b>ถ้าเพิ่มอันใหม่ ต้องเพิ่ม route ใน lib/demo.ts ด้วย</b> ไม่งั้นหน้า demo พัง"),
                ],
            },
            {
                "path": "frontend/lib/demo.ts",
                "what": "โหมด demo: backend ปลอมใน memory ของ browser ให้เพื่อน/กรรมการเปิด <code>/demo</code> แล้วกดได้ทุกหน้าโดยไม่ต้อง login ข้อมูลเหมือน <code>demo_seed.py</code> วันที่นับจากวันนี้",
                "analogy": "เหมือน <b>บ้านตัวอย่าง</b> ในโครงการหมู่บ้าน: เดินดูได้ทุกห้อง เปิดก๊อกน้ำได้ แต่ท่อไม่ได้ต่อกับประปาจริง ออกจากบ้านแล้วทุกอย่างกลับเหมือนเดิม",
                "why": [
                    "กรรมการต้องเปิด demo ได้ (ข้อกำหนดของ YAI) แต่ Google OAuth เคยจำกัดแค่ test user = demo แก้ปัญหานี้",
                    "อยู่หลัง <code>request()</code> ใน api.ts หน้าไม่ต้องรู้เลย redesign แล้ว demo ยังใช้ได้",
                    "<code>sessionStorage</code> (ไม่ใช่ localStorage) = ปิดแท็บแล้วออกจาก demo เอง, และข้อมูลอยู่ใน memory รีเฟรชแล้วเริ่มใหม่ ไม่เคยเขียน DB จริง",
                    "แชทตอบข้อความตายตัว (ไม่เรียก Claude = ไม่มีใครมาเผาเครดิตผ่าน demo)",
                    "วันที่นับจากวันนี้ (<code>day(n)</code>) demo ไม่มีวันหมดอายุ",
                ],
                "notes": [
                    ("const DEMO_KEY", "เปิด/ปิดโหมดด้วย sessionStorage"),
                    ("const NEWS", "ข้อมูลตัวอย่าง: วันที่แบบ “อีก n วัน” และ event() เติมช่องที่ไม่ได้ใส่ให้เป็น null"),
                    ("function buildEvents", "5 งานตัวอย่าง (มี unsure ด้วย confidence 0.4)"),
                    ("function buildActions", "timeline ตัวอย่าง มีอันที่ undo ได้และอันที่รอตัดสินใจ"),
                    ("let state: State | null = null;", "สถานะทั้งหมดอยู่ในตัวแปรเดียว สร้างครั้งแรกที่ใช้ (<code>??=</code>)"),
                    ("function log(", "ตัวช่วยที่ทำงานเหมือน backend: log, events, applications, calendar, briefing (เลียนแบบ briefing.py)"),
                    ("export class DemoError", "error ที่มี status เหมือน HTTP"),
                    ("export async function demoRequest", "<b>router ปลอม</b>: ดู method + path แล้วตอบเหมือน backend ทีละ endpoint ใช้ regex จับ path ที่มี id ไม่มี route = 404 “โหมดตัวอย่างยังไม่มี ...”"),
                ],
            },
            {
                "path": "frontend/lib/deck.ts",
                "what": "กฎของกองการ์ดหน้าแรก: ตัวกรองวงกลม (ทั้งหมด, ได้ชั่วโมง, ใกล้ปิดรับ, ฟรี, ...), การ์ดไหนยังเหลือให้ปัด, และการจำการ์ดที่ปัดซ้าย",
                "why": [
                    "แยกออกจากหน้า (PR #17 review) = redesign เปลี่ยน UI ได้โดยไม่แตะว่าอะไรเข้ากอง",
                    "ปัดซ้ายเก็บแค่ใน browser (localStorage) ไม่ส่ง server = เก็บข้อมูลน้อยที่สุด",
                    "ตัด not_eligible ออก แต่ <b>unsure ยังอยู่</b> ตามกฎทอง",
                    "backend เรียงตาม deadline มาแล้ว การ์ดแรกเลยด่วนที่สุดเสมอ",
                ],
                "notes": [
                    ("export const FILTERS", "ตัวกรองแต่ละอัน = id, ชื่อ, สี, และฟังก์ชัน <code>test</code> ว่างานไหนผ่าน"),
                    ("export function buildDeck", "การ์ดที่เหลือ: ยังไม่อยู่บนบอร์ด, ไม่ใช่ not_eligible, ไม่เคยข้าม, ยังไม่ปัดรอบนี้, ผ่านตัวกรอง"),
                    ("const SKIPPED_KEY", "อ่าน/เขียน set ของ id ที่ข้ามใน localStorage"),
                ],
            },
            {
                "path": "frontend/app/page.tsx",
                "what": "หน้าแรก (UI v3): สรุป Scout 1 บรรทัด → วงกลมหมวด → กองการ์ด → ✕ / เหตุผลของ Scout / ♥ → คำถามด่วนที่เปิดแชท",
                "why": [
                    "ปัดขวา = บันทึกที่ server (<code>PUT /me/applications</code>), ปัดซ้าย = จำในเครื่อง",
                    "undo ย้อนการปัดล่าสุดของรอบนี้ รวมถึงลบที่ server ด้วย",
                    "บันทึกพลาด = เอาการ์ดคืน + โชว์ error ไม่หายเงียบ",
                    "มีปุ่ม ✕/♥ ด้วย ไม่ใช่ปัดอย่างเดียว (คนที่ลากไม่ได้ก็ใช้ได้ = accessibility)",
                ],
                "notes": [
                    ("export default function Home", "<b>state</b>: โหลด 3 อย่างพร้อมกันด้วย <code>Promise.all</code>, ตัวกรอง, set ที่ข้าม, ประวัติการปัด (ไว้ undo)"),
                    ("if (needsLogin)", "ยังไม่ login / error / กำลังโหลด แล้วคำนวณกองการ์ด (การ์ดบน + ใบถัดไป)"),
                    ("const decide = async", "<b>ปัด 1 ครั้ง</b>: จดประวัติ → ซ้าย = เก็บ localStorage → ขวา = PUT lane interested (พลาดก็เอาการ์ดคืน)"),
                    ("const undo = async", "ย้อนครั้งล่าสุด: ขวา → DELETE ที่ server, ซ้าย → ลบจาก set"),
                    ("const resetSkipped", "ดูใบที่ข้ามอีกครั้ง"),
                    ("return (", "<b>JSX</b>: ลิงก์ไป /scout, วงกลมหมวด, กองการ์ด (ใบถัดไปเอียงอยู่ข้างหลัง), ปุ่ม undo, ข้อความตอนหมดกอง, ปุ่ม ✕/♥, คำถามด่วน"),
                ],
            },
            {
                "path": "frontend/components/SwipeCard.tsx",
                "what": "การ์ดงาน 1 ใบที่ลากซ้าย/ขวาได้ ด้วย Pointer Events (ใช้ได้ทั้งเมาส์ นิ้ว และปากกา)",
                "analogy": "เหมือนจับไพ่แล้วลาก: ไพ่ตามนิ้วและเอียงตามระยะ ลากเกิน 100 px = ตัดสินใจแล้ว ไพ่ปลิวออก ไม่ถึง = เด้งกลับที่เดิม",
                "why": [
                    "<code>setPointerCapture</code> เฉพาะตอนลากจริง (&gt; 5 px) ไม่ใช่ตอนกด เพราะถ้า capture ทันที คลิกเมาส์ที่ “ดูเพิ่ม” จะไปโดนการ์ดแทน (บั๊กที่เจอตอน review PR #17)",
                    "ไม่มี transition ตอนลาก (การ์ดติดนิ้ว) มี transition ตอนปล่อย (เด้งนุ่ม ๆ)",
                    "<code>useImperativeHandle</code> ให้ปุ่ม ✕/♥ ข้างนอกสั่งการ์ดปลิวได้ animation เดียวกัน",
                    "ตราประทับ “สนใจ/ข้าม” ค่อย ๆ ชัดขึ้นตามระยะลาก = บอกผลล่วงหน้าก่อนปล่อย",
                ],
                "notes": [
                    ("const THRESHOLD", "ระยะที่นับว่าตัดสินใจ, ระยะปลิว, เวลา animation"),
                    ("export interface SwipeHandle", "สิ่งที่ parent สั่งได้: fly()"),
                    ("export default function SwipeCard", "state: ระยะ dx, กำลังลากไหม, จุดเริ่ม, เคยขยับไหม"),
                    ("const fly = ", "ปลิวออก แล้วรอ animation จบ (setTimeout) ค่อยบอก parent"),
                    ("const down = ", "<b>3 จังหวะ</b>: กด (จำจุดเริ่ม) → ขยับ (ขยับจริงค่อย capture, การ์ดตาม dx) → ปล่อย (เกินเกณฑ์ปลิว ไม่งั้นกลับ)"),
                    ("const likeOpacity", "ความชัดของตราประทับ 0–1 ตามระยะ"),
                    ("return (", "JSX: transform = เลื่อน + หมุน dx/16 องศา, รูปทรง 3D ลอย, ป้าย eligibility, ตราประทับ, ชื่อ, ลิงก์ “ดูเพิ่ม” (กันคลิกถ้าเพิ่งลาก)"),
                ],
            },
            {
                "path": "frontend/components/ChatPanel.tsx",
                "what": "กล่องแชทกับ Scout ประวัติอยู่ใน React state อย่างเดียว ส่ง 12 ข้อความล่าสุดไปทุกครั้ง",
                "why": [
                    "ไม่เก็บแชทที่ server: รีเฟรช = เริ่มใหม่ (สิ่งที่นักศึกษาพิมพ์ไม่ถูกเก็บ)",
                    "ข้อความที่ guard บล็อก (รหัสผ่าน) ติดป้าย <code>local</code> โชว์บนจอแต่ <b>ไม่ถูกส่งซ้ำอีกเลย</b>",
                    "โชว์ลิงก์ในคำตอบเป็นลิงก์ แต่ไม่ render HTML จากโมเดล (กัน XSS)",
                    "ส่งพลาด = คืนคำถามในช่องพิมพ์ให้กดส่งใหม่",
                    "คำถามด่วนจากหน้าแรกมาเป็น <code>/scout?ask=...</code> ถามครั้งเดียวแล้วลบออกจาก URL (รีเฟรชไม่ถามซ้ำ)",
                ],
                "notes": [
                    ("const EXAMPLES", "ตัวอย่างคำถาม + จำนวนข้อความที่ส่ง"),
                    ("function Linkified", "แยกข้อความด้วย regex URL แล้วทำเฉพาะส่วนที่เป็น URL เป็น &lt;a&gt;"),
                    ("export default function ChatPanel", "state ของแชท"),
                    ("const send = async", "<b>ส่ง 1 ครั้ง</b>: กรอง local ออก → ส่ง 12 ล่าสุด → guard secret = ติด local ทั้งคำถามและคำตอบ"),
                    ("const asked = useRef(false);", "คำถามจาก ?ask= ถามครั้งเดียว (React dev รัน effect 2 รอบ)"),
                ],
            },
            {"path": "frontend/lib/supabase.ts", "what": "สร้าง Supabase client สำหรับ Google login (null ถ้าไม่ได้ตั้ง env = ใช้ login ทดสอบแทน) และ <code>accessToken()</code> ที่ Supabase refresh ให้เอง"},
            {"path": "frontend/lib/useLoad.ts", "what": "hook ที่ทุกหน้าใช้: โหลดข้อมูลครั้งเดียว คืน <code>{ data, error, needsLogin, reload }</code> ได้ 401 = ส่งไปหน้า login ใช้ร่วมกันแทนการ copy โค้ดโหลดไปทุกหน้า"},
            {"path": "frontend/lib/eventView.ts", "what": "หน้าตาของงานบนการ์ด: สีพื้นหลัง + รูปทรง 3D ต่อหมวด (ยังไม่มีรูปจริง), บรรทัดเล็กสีพีช (kicker), และเหตุผลของ Scout 1 บรรทัด ใช้ร่วมระหว่างหน้าแรกกับหน้ารายละเอียด เลยพูดเหมือนกันเสมอ"},
            {"path": "frontend/lib/format.ts", "what": "แปลงวันที่เป็นภาษาไทย, ชื่อหมวด/lane เป็นไทย, คำอธิบาย kind ของ timeline"},
            {"path": "frontend/lib/types.ts", "what": "type ของ TypeScript ที่ตรงกับ schemas.py ฝั่ง backend (EventOut, AgentAction, ...) ถ้า backend เปลี่ยนรูปข้อมูล ต้องแก้ที่นี่ด้วย"},
            {"path": "frontend/app/layout.tsx", "what": "โครงหลักของทุกหน้า: font Kanit (next/font โหลดตอน build ไม่เรียก Google ตอนผู้ใช้เปิด), metadata สำหรับติดตั้งเป็นแอปบนมือถือ (PWA), ห่อทุกหน้าด้วย AppShell"},
            {"path": "frontend/components/AppShell.tsx", "what": "กรอบรอบทุกหน้า: โลโก้ SCOUT ด้านบน, เมนูล่าง 5 ปุ่ม (มือถือ) หรือแถบซ้าย (คอม), แถบ “โหมดตัวอย่าง” เมื่ออยู่ใน demo หน้า login/onboarding ไม่มีเมนู"},
            {"path": "frontend/app/scout/page.tsx", "what": "หน้า Scout (ปุ่มวิ้งค์ตรงกลาง): แชท → สรุปเช้า → ตัวเลข 24 ชม. → การ์ดรอตัดสินใจ (อนุมัติ/ปฏิเสธ) + สัปดาห์นี้ → timeline พร้อมปุ่ม undo = แนวคิด agent-first: Scout รายงานว่าทำอะไรไป และถามเฉพาะที่จำเป็น"},
            {"path": "frontend/app/login/page.tsx", "what": "หน้า login: บอกว่า Scout ทำอะไร + checkbox consent (PDPA) + ปุ่ม Google จำ checkbox ไว้ใน localStorage ก่อนไป Google เพราะ state ของ React หายตอนออกจากหน้า แล้วส่ง consent ไป server ตอนกลับมา"},
            {"path": "frontend/app/onboarding/page.tsx", "what": "ตั้งโปรไฟล์ (ระดับ, ปี, สาขา, ปีเกิด, สัญชาติ, งบ) ข้อความบอกว่าทำไมถาม เพราะ eligibility.py ใช้ค่าพวกนี้เทียบ"},
            {"path": "frontend/app/settings/page.tsx", "what": "ตั้งค่า: บัญชี, โปรไฟล์, การ์ด LINE, เว็บที่ติดตาม (ใส่ URL + pattern), ลบบัญชี (DELETE /me = ลบจริง)"},
            {"path": "frontend/components/LineCard.tsx", "what": "การ์ดเชื่อม LINE: ขอรหัส 6 หลัก, ปุ่มเพิ่มเพื่อน/เปิด LINE พร้อมรหัส, ถาม backend ทุก 3 วินาทีว่าใช้รหัสแล้วหรือยัง กฎทั้งหมดอยู่ backend การ์ดนี้แค่แสดง"},
            {"path": "frontend/app/applied/page.tsx", "what": "บอร์ดสมัครไว้: lane ซ้ายไปขวา ปุ่มเดียวเลื่อนการ์ดไป lane ถัดไป"},
            {"path": "frontend/app/calendar/page.tsx", "what": "ปฏิทิน 30 วันเป็น agenda list จัดกลุ่มตามวัน (อ่านบนมือถือง่ายกว่าตารางเดือน และส่วนใหญ่วันละ 0–2 เรื่อง)"},
            {"path": "frontend/app/discover/page.tsx", "what": "รายการงานทั้งหมด (หน้าเก่าก่อน v3) กรอง สมัครได้/ไม่แน่ใจ/สนใจแล้ว กดสนใจได้"},
            {"path": "frontend/app/events/[id]/page.tsx", "what": "รายละเอียดงาน: ทุกช่องที่แกะได้, เหตุผล eligibility, ลิงก์ต้นฉบับ + ลิงก์สมัคร (นักศึกษากดสมัครเอง Scout ไม่สมัครแทน)"},
            {"path": "frontend/app/demo/page.tsx", "what": "แค่เปิดโหมด demo แล้วพาไปหน้าแรก ลิงก์นี้คือที่แชร์ให้กรรมการ"},
        ],
        "exercise": """<p>เพิ่มตัวกรอง “ออนไลน์” ในกองการ์ด แก้แค่ <code>frontend/lib/deck.ts</code> ไฟล์เดียว: เพิ่มบรรทัดนี้ใน <code>FILTERS</code></p>
<pre class="code" style="padding:10px 16px">{ id: "online", label: "ออนไลน์", color: "radial-gradient(circle at 30% 30%,#e0f7ff,#19b5c4 55%,#08343a)", test: (e) => e.event.is_online === true },</pre>
<p>รัน <code>npm run dev</code> เปิด <code>http://localhost:3000/demo</code> กดวงกลม “ออนไลน์” ต้องเหลือ Cloud Computing Talk ใบเดียว สังเกตว่าเราไม่ได้แตะ <code>page.tsx</code> เลย นี่คือผลของการแยกตรรกะไว้ใน lib/ (ลองแล้วจะเก็บหรือ <code>git checkout</code> ทิ้งก็ได้)</p>""",
    }
    return [fe]
