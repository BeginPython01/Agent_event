"""Chapter on frontend/ (Next.js), with screenshots of every page."""


def chapters(shot):
    shots = "".join([
        shot("02-home.jpg", "หน้าแรก <code>/</code> บนมือถือ (รูปทั้งหมดมาจากโหมด demo ที่เป็นภาษาอังกฤษ)"),
        shot("03-swipe.jpg", "โหมดปัดการ์ด เปิดจากแถบสีฟ้าในหน้าแรก"),
        shot("04-event-detail.jpg", "<code>/events/[id]</code>: รายละเอียดงาน"),
        shot("06-scout.jpg", "<code>/scout</code>: แชท + Scout เดิน + งานด่วน + เรื่องที่รอเราตอบ"),
        shot("05-applied.jpg", "<code>/applied</code>: งานที่เก็บไว้ (Saved)"),
        shot("07-calendar.jpg", "<code>/calendar</code>: ปฏิทินรายเดือน"),
        shot("11-profile.jpg", "<code>/profile</code>: ข้อมูลที่ใช้เช็กสิทธิ์"),
        shot("08-settings.jpg", "<code>/settings</code>: LINE, เว็บที่ติดตาม, ลบบัญชี"),
        shot("01-login.jpg", "<code>/login</code>: บอกว่า Scout ทำอะไร + consent PDPA"),
        shot("09-onboarding.jpg", "<code>/onboarding</code>: โปรไฟล์ที่ eligibility ใช้"),
        shot("10-privacy.jpg", "<code>/privacy</code>: นโยบายความเป็นส่วนตัว (ไทย + อังกฤษ)"),
        shot("12-desktop.jpg", "หน้าแรกบนคอม (จอกว้าง 1024px ขึ้นไป)"),
    ])
    fe = {
        "id": "frontend", "toc": "frontend: หน้าเว็บ",
        "title": "12 · frontend: หน้าเว็บ (Next.js)",
        "intro": f"""<p>Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 แต่ละโฟลเดอร์ใน <code>app/</code> คือ 1 หน้า (file-based routing: <code>app/calendar/page.tsx</code> = <code>/calendar</code>) ทุกหน้าเป็น <code>"use client"</code> เพราะต้องใช้ login token และ localStorage ที่มีแค่ใน browser</p>
<div class="shots">{shots}</div>
<h3>3 ชั้นของ frontend</h3>
<table>
<tr><th>ชั้น</th><th>โฟลเดอร์</th><th>หน้าที่</th></tr>
<tr><td>หน้า</td><td><code>app/</code></td><td>วาง layout, เรียก <code>useLoad("events", ...)</code>, ส่งต่อให้ component</td></tr>
<tr><td>ชิ้นส่วน</td><td><code>components/</code></td><td>การ์ดปัด, หน้าแรกของคอม, Scout เดิน, กรอบเมนู, การ์ด LINE, หน้ารอโหลด, ปุ่ม/ป้ายทั่วไป และภาพวาด (<code>art/</code>)</td></tr>
<tr><td>ตรรกะ</td><td><code>lib/</code></td><td>คุยกับ backend (api.ts), จำคำตอบล่าสุด (cache.ts), โหมด demo (demo.ts), 2 ภาษา (lang.ts), กฎของรายการ (deck.ts), ข้อความ/สีของงาน (eventView.ts), ท่าเดินของ Scout (walk.ts), type (types.ts)</td></tr>
</table>
<div class="box why"><b>ทำไมออกแบบแบบนี้</b><ul>
<li><b>ตรรกะอยู่ใน <code>lib/</code> ไม่อยู่ใน component</b> เปลี่ยนหน้าตาได้โดยไม่แตะกฎ (ใช้ได้จริง: redesign มาแล้ว 2 รอบ กฎใน <code>deck.ts</code> ยังเป็นชุดเดิม)</li>
<li>กฎสำคัญทั้งหมด (สมัครได้ไหม, รหัส LINE, ใครได้รับข้อความ) อยู่ที่ backend frontend แค่แสดงผล = คนแก้โค้ดใน browser ก็โกงกฎไม่ได้</li>
<li>เรียก backend ผ่าน <code>lib/api.ts</code> ที่เดียว: ที่อยู่ API + header login + แปลง error เป็นภาษาไทย อยู่จุดเดียว</li>
<li>โหมด demo ซ่อนอยู่ใน <code>request()</code> หน้าไม่รู้ด้วยซ้ำว่ากำลังใช้ข้อมูลตัวอย่าง</li>
<li>ธีม “Clean” (15 ธ.ค.): เทาเข้มอมฟ้า + ฟ้า, font IBM Plex Sans Thai, <b>สีเหลืองมีแค่ที่ตัว Scout</b> สีทุกสีเป็นตัวแปรใน <code>app/globals.css</code> ที่เดียว เปลี่ยนโทนทั้งแอปได้โดยไม่ต้องไล่แก้ทีละหน้า</li>
<li><b>ทำไมแอปเคยช้า</b> (แก้ 24 ธ.ค.): server ฟรีหลับ, เปลี่ยนแท็บแล้วโหลดใหม่ทุกครั้ง, ภาพเล็กในรายการขยับพร้อมกัน 162 จุด และพิมพ์ค้นหา 1 ตัวอักษร = วาดรายการใหม่ทั้งหมด ดูวิธีแก้ใน <code>api.ts</code>, <code>useLoad.ts</code>, <code>art/index.tsx</code> และ <code>page.tsx</code></li>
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
                    "<b>server หลับ</b> (Render ฟรีหลับเมื่อไม่มีคนใช้ 15 นาที): ทุกหน้ารอ <code>wakeServer()</code> ตัวเดียวกัน แล้วถามใหม่ให้เอง ถ้าต่างคนต่างยิงซ้ำ Render จะยิ่งไม่ยอมปลุก",
                    "ส่งซ้ำเองเฉพาะ GET (อ่านกี่ครั้งก็ไม่มีอะไรเปลี่ยน) ส่วนบันทึก/ลบ/แชทไม่ส่งซ้ำ เพราะครั้งแรกอาจสำเร็จไปแล้ว",
                ],
                "notes": [
                    ("const API_URL", "ที่อยู่ backend จาก env (<code>NEXT_PUBLIC_*</code> ถูกอบเข้าโค้ดตอน build) ไม่มีก็ใช้ localhost"),
                    ("export function getUserId", "dev login: เก็บ user id ใน localStorage (try/catch เพราะโหมดส่วนตัวอาจบล็อก storage)"),
                    ("export interface ChatMessage", "type ของแชท ตรงกับ schemas.py ฝั่ง backend"),
                    ("export class ApiError", "error ที่มี status code หน้าอื่นเช็ก 401 แล้วพาไป login ได้"),
                    ("export async function isSignedIn", "login อยู่ไหม (demo = ถือว่า login)"),
                    ("async function authHeaders", "Supabase มี → Bearer token, ไม่มี → X-User-Id"),
                    ("const ASLEEP", "code ที่แปลว่า server ยังหลับ และเวลารอระหว่างแต่ละครั้ง (รวม 75 วิ) ถ้า backend อยู่ในเครื่องเราไม่ต้องรอ"),
                    ("export function wakeServer", "ถาม <code>/health</code> จนกว่าจะตอบ ทุกคนใช้ Promise ตัวเดียวกัน"),
                    ("async function request<T>", "<b>หัวใจ</b>: demo → ตอบจาก memory / ไม่งั้น fetch + header → ไม่ ok → อ่าน <code>detail</code> จาก FastAPI เป็นข้อความ error"),
                    ("async function change<T>", "คำสั่งที่แก้ข้อมูล: สำเร็จแล้วลบคำตอบเก่าที่ไม่จริงแล้วออกจาก cache"),
                    ("export const api = {", "ทุก endpoint ในรูปฟังก์ชันสั้น ๆ <b>ถ้าเพิ่มอันใหม่ ต้องเพิ่ม route ใน lib/demo.ts ด้วย</b> ไม่งั้นหน้า demo พัง"),
                ],
            },
            {
                "path": "frontend/lib/demo.ts",
                "what": "โหมด demo: backend ปลอมใน memory ของ browser ให้เพื่อน/กรรมการเปิด <code>/demo</code> แล้วกดได้ทุกหน้าโดยไม่ต้อง login เป็นภาษาอังกฤษ งานเป็นของจริงจาก 3 เว็บ (อ่านเมื่อ 23 ธ.ค.) ส่วนที่แต่งเองเขียนว่า (example)",
                "analogy": "เหมือน <b>บ้านตัวอย่าง</b> ในโครงการหมู่บ้าน: เดินดูได้ทุกห้อง เปิดก๊อกน้ำได้ แต่ท่อไม่ได้ต่อกับประปาจริง ออกจากบ้านแล้วทุกอย่างกลับเหมือนเดิม",
                "why": [
                    "กรรมการต้องเปิด demo ได้ (ข้อกำหนดของ YAI) แต่ Google OAuth เคยจำกัดแค่ test user = demo แก้ปัญหานี้",
                    "อยู่หลัง <code>request()</code> ใน api.ts หน้าไม่ต้องรู้เลย redesign แล้ว demo ยังใช้ได้",
                    "<code>sessionStorage</code> (ไม่ใช่ localStorage) = ปิดแท็บแล้วออกจาก demo เอง, และข้อมูลอยู่ใน memory รีเฟรชแล้วเริ่มใหม่ ไม่เคยเขียน DB จริง",
                    "แชทตอบข้อความตายตัว (ไม่เรียก Claude = ไม่มีใครมาเผาเครดิตผ่าน demo)",
                    "งานจริงใช้วันที่จริง เลยหายจากรายการเองเมื่อเลย deadline ส่วนงานตัวอย่างนับวันจากวันนี้ (<code>day(n)</code>) จึงมีงานด่วนให้ดูเสมอ",
                ],
                "notes": [
                    ("const DEMO_KEY", "เปิด/ปิดโหมดด้วย sessionStorage"),
                    ("const NEWS", "ที่อยู่ของเว็บจริงที่ใช้ และตัวช่วย event() ที่เติมช่องที่ไม่ได้ใส่ให้เป็น null"),
                    ("function buildEvents", "รายการงานในเดโม มีครบทั้งสมัครได้ / ไม่แน่ใจ / น่าสงสัย"),
                    ("function buildActions", "timeline ตัวอย่าง มีอันที่ undo ได้และอันที่รอตัดสินใจ"),
                    ("let state: State | null = null;", "สถานะทั้งหมดอยู่ในตัวแปรเดียว สร้างครั้งแรกที่ใช้ (<code>??=</code>)"),
                    ("function log(", "ตัวช่วยที่ทำงานเหมือน backend: log, events, applications, calendar, briefing (เลียนแบบ briefing.py)"),
                    ("export class DemoError", "error ที่มี status เหมือน HTTP"),
                    ("export async function demoRequest", "<b>router ปลอม</b>: ดู method + path แล้วตอบเหมือน backend ทีละ endpoint ใช้ regex จับ path ที่มี id ไม่มี route = 404 “The demo doesn't have ... yet”"),
                ],
            },
            {
                "path": "frontend/lib/useLoad.ts",
                "what": "hook ที่ทุกหน้าใช้โหลดข้อมูล บอกแค่ชื่อที่ต้องการ เช่น <code>useLoad(\"events\", \"watched\")</code> ได้ <code>{ data, error, needsLogin, reload }</code>",
                "analogy": "เหมือน <b>ถามเพื่อนที่เพิ่งไปดูมา</b>: ตอบจากที่จำได้ก่อนทันที แล้วค่อยเดินไปดูใหม่ให้แน่ใจ ถ้ามีอะไรเปลี่ยนก็บอกอีกที (ชื่อทางการคือ stale-while-revalidate)",
                "why": [
                    "เดิมเปลี่ยนแท็บไปกลับ = รอโหลดใหม่ทุกครั้ง ตอนนี้โชว์คำตอบล่าสุดก่อน แล้วโหลดของใหม่มาทับเบื้องหลัง",
                    "ใช้ <b>ชื่อ</b>แทนการส่งฟังก์ชัน เพราะ 2 หน้าที่ขอ “events” เหมือนกันจะได้ใช้คำตอบเดียวกัน เปิดรายละเอียดงานจากหน้าแรกเลยไม่ต้องรอ",
                    "โหลดหลายอย่างพร้อมกันด้วย <code>Promise.all</code> = รอเท่าอันที่ช้าที่สุด ไม่ใช่ผลรวม",
                    "ได้ 401 = ส่งไปหน้า login ที่เดียว ไม่ต้อง copy ไปทุกหน้า",
                ],
                "notes": [
                    ("const LOADERS", "ชื่อ → วิธีโหลด TypeScript รู้ type ของคำตอบจากตรงนี้เอง"),
                    ("function fromMemory", "มีครบทุกชื่อใน cache ไหม ถ้าขาดอันเดียวก็รอโหลดก่อน"),
                    ("export function useLoad", "เริ่มจากของที่จำไว้ แล้วโหลดใหม่เสมอ"),
                    ("const visitor = currentVisitor();", "กันพลาด: ถ้าออกจากระบบระหว่างรอ คำตอบที่มาถึงทีหลังเป็นของคนเก่า ทิ้งเลย"),
                ],
            },
            {
                "path": "frontend/lib/deck.ts",
                "what": "กฎของหน้าแรก: แต่ละแท็บ (เปิดรับ / ใหม่ / ใกล้ปิด) โชว์งานไหน, การ์ดไหนยังเหลือให้ปัด, และจำการ์ดที่ปัดซ้าย",
                "why": [
                    "แยกออกจากหน้า = redesign เปลี่ยน UI ได้โดยไม่แตะว่าอะไรเข้ารายการ",
                    "ปัดซ้ายเก็บแค่ใน browser (localStorage) ไม่ส่ง server = เก็บข้อมูลน้อยที่สุด",
                    "ตัด not_eligible ออก แต่ <b>unsure ยังอยู่</b> ตามกฎทอง",
                    "งานน่าสงสัยไม่ถูกซ่อน แต่อยู่ท้ายสุดเสมอ และ Scout ไม่ยอมเก็บให้",
                ],
                "notes": [
                    ("export function buildDeck", "การ์ดที่เหลือ: ยังไม่ได้เก็บ, ไม่ใช่ not_eligible, ไม่เคยข้าม, ยังไม่ปัดรอบนี้"),
                    ("export const listTabs", "3 แท็บเหนือรายการ"),
                    ("export function listRows", "แถวในแต่ละแท็บ + ค้นหา (ชื่อ, ผู้จัด, หมวด ทั้งไทยและอังกฤษ)"),
                    ("const SKIPPED_KEY", "อ่าน/เขียน set ของ id ที่ข้ามใน localStorage"),
                    ("export function siteTiles", "แถว “เว็บที่ติดตาม”: แต่ละเว็บมีงานเปิดรับกี่งาน"),
                ],
            },
            {
                "path": "frontend/app/page.tsx",
                "what": "หน้าแรก: ค้นหา → แถบ “N event ใหม่” (เปิดโหมดปัดการ์ด) → เว็บที่ติดตาม → 3 แท็บ → รายการงาน บนคอมใช้ <code>DesktopHome.tsx</code> แทน",
                "why": [
                    "ปัดขวา = บันทึกที่ server (<code>PUT /me/applications</code>), ปัดซ้าย = จำในเครื่อง",
                    "undo ย้อนการปัดล่าสุดของรอบนี้ รวมถึงลบที่ server ด้วย",
                    "บันทึกพลาด = เอาการ์ดคืน + โชว์ error ไม่หายเงียบ",
                    "<code>key={tab}</code> ที่รายการ: เปลี่ยนแท็บแล้วเล่น animation ใหม่ แต่ <b>ไม่</b>ใส่คำค้นใน key เพราะ React จะทิ้งแล้วสร้างทั้งรายการใหม่ทุกตัวอักษรที่พิมพ์",
                    "ยังไม่มีเว็บที่ติดตาม = โชว์ <code>FirstSite</code> ให้เพิ่มเว็บข่าว มฟล. ได้ในคลิกเดียว เพราะไม่มีเว็บ = ไม่มีงานให้ดูเลย",
                ],
                "notes": [
                    ("export default function Home", "<b>state</b>: แท็บ, คำค้น, set ที่ข้าม, ประวัติการปัด (ไว้ undo), เปิดโหมดปัดอยู่ไหม"),
                    ("if (needsLogin)", "ยังไม่ login / รอข้อมูล แล้วคำนวณกองการ์ดกับแถวที่จะโชว์"),
                    ("const decide = async", "<b>ปัด 1 ครั้ง</b>: งานน่าสงสัย = ไม่เก็บ → จดประวัติ → ซ้าย = localStorage → ขวา = PUT lane interested (พลาดก็เอาการ์ดคืน)"),
                    ("const undo = async", "ย้อนครั้งล่าสุด: ขวา → DELETE ที่ server, ซ้าย → ลบจาก set"),
                    ("const toggleSave = async", "หัวใจในรายการบนคอม ใช้คำสั่งเดียวกับการปัด"),
                    ("<DesktopHome", "<b>JSX</b>: หน้าของคอมกับมือถืออยู่ด้วยกัน CSS เลือกโชว์อันเดียว (<code>hidden lg:block</code> / <code>lg:hidden</code>)"),
                ],
            },
            {
                "path": "frontend/lib/walk.ts",
                "what": "คณิตศาสตร์ของการเดิน: บอกว่า ณ ก้าวนี้ เท้าซ้าย/ขวา เข่า แขน และตัวอยู่ตรงไหน ไม่มี React และไม่ได้วาดอะไรเอง",
                "analogy": "เหมือน <b>คนเชิดหุ่น</b>: ScoutWalker ถามว่า “เดินมากี่ก้าวแล้ว” ไฟล์นี้ตอบว่าต้องดึงเชือกเส้นไหนแค่ไหน",
                "why": [
                    "เท้าข้างที่เหยียบพื้นต้อง<b>ไม่ไถล</b>: ระยะที่ตัวขยับกับระยะที่เท้าถอยหลังต้องเท่ากัน จึงคิดจากระยะทางจริง ไม่ใช่จากเวลา",
                    "สะโพกอยู่<b>ข้างใน</b>ลำตัว (<code>HIP_Y</code>) ขาจึงหลุดจากตัวไม่ได้ ไม่ว่าจะอยู่ท่าไหน",
                    "บั๊กเดิม: CSS ของเราตั้งชื่อ animation ว่า <code>bounce</code> ซ้ำกับของ Tailwind อันของ Tailwind ชนะ ตัวเลยเด้งขึ้นไปจนขาขาด",
                ],
                "notes": [
                    ("export const HIP_Y", "ตัวเลขของร่างกาย: ความสูงสะโพก พื้น ความยาวก้าว ความสูงตอนยกเท้า"),
                    ("function footAt", "ครึ่งแรกของก้าวเท้าอยู่กับพื้น ครึ่งหลังยกแล้วเหวี่ยงไปข้างหน้า ขา 2 ข้างทำเหมือนกันแต่ห่างกันครึ่งก้าว"),
                    ("export function poseAt", "รวมเป็นท่าเต็มตัว <code>amount</code> 0 = ยืน, 1 = เดินเต็มความเร็ว ค่าตรงกลางทำให้ออกตัวและหยุดนุ่ม ๆ"),
                ],
            },
            {
                "path": "frontend/components/ScoutWalker.tsx",
                "what": "แถบบนของหน้าแชทที่ Scout เดินไปมา: เดินสั้น ๆ หยุด โบกมือ แล้วเลือกจุดใหม่",
                "why": [
                    "ใช้ <code>requestAnimationFrame</code> ลูปเดียวขยับทุกอย่าง (ระยะทาง → ก้าว → ท่า) เดิมการเลื่อนกับขาเป็น animation คนละตัว จอกว้างเลยเดินไม่ตรงกัน",
                    "เดินครั้งละ 80–240 px เท่ากันทั้งมือถือและคอม",
                    "ลูปทำงานเฉพาะตอนเดิน ตอนยืนไม่คำนวณอะไรเลย",
                    "เครื่องที่ตั้ง “ลดการเคลื่อนไหว” (<code>prefers-reduced-motion</code>) Scout จะยืนเฉย ๆ",
                ],
                "notes": [
                    ("const WIDTH", "ขนาด ความเร็ว และความเร่ง"),
                    ("function nextSpot", "สุ่มจุดต่อไป ไม่ใกล้ไป ไม่ไกลไป และไม่ตกขอบ"),
                    ("const draw = ", "เอาท่าจาก walk.ts ไปใส่ใน SVG โดยตรง ไม่ผ่าน React state (60 ครั้งต่อวินาทีจะหนักเกิน)"),
                    ("const walkTo = ", "เดิน 1 ครั้ง: เร่ง → เดิน → เบรก → หันหน้ากลับมา"),
                    ("const wait = ", "พักแล้วสุ่มเดินใหม่"),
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
                    ("return (", "JSX: transform = เลื่อน + หมุน dx/16 องศา, รูปของงาน, ป้ายหมวด, คำเตือนถ้าน่าสงสัย, ตราประทับ, ชื่อ, ลิงก์ “ดูเพิ่ม” (กันคลิกถ้าเพิ่งลาก)"),
                ],
            },
            {
                "path": "frontend/lib/useChat.ts",
                "what": "ตรรกะของแชทกับ Scout ประวัติอยู่ใน React state อย่างเดียว ส่งข้อความล่าสุดไปทุกครั้ง หน้า <code>/scout</code> แค่เอาไปวาด",
                "why": [
                    "ไม่เก็บแชทที่ server: รีเฟรช = เริ่มใหม่ (สิ่งที่นักศึกษาพิมพ์ไม่ถูกเก็บ)",
                    "ข้อความที่ guard บล็อก (รหัสผ่าน) โชว์บนจอแต่ <b>ไม่ถูกส่งซ้ำอีกเลย</b>",
                    "ส่งพลาด = คืนคำถามในช่องพิมพ์ให้กดส่งใหม่",
                    "คำถามจากหน้าอื่นมาเป็น <code>/scout?ask=...</code> ถามครั้งเดียวแล้วลบออกจาก URL",
                ],
            },
            {"path": "frontend/lib/supabase.ts", "what": "สร้าง Supabase client สำหรับ Google login (null ถ้าไม่ได้ตั้ง env = ใช้ login ทดสอบแทน) และ <code>accessToken()</code> ที่ Supabase refresh ให้เอง"},
            {"path": "frontend/lib/cache.ts", "what": "คำตอบล่าสุดของแต่ละ API เก็บใน memory ระหว่างเปิดแอป ปิดแท็บแล้วหาย (ไม่มีข้อมูลส่วนตัวค้างในเครื่องที่ใช้ร่วมกัน) และล้างทุกครั้งที่ออกจากระบบหรือเข้า/ออก demo"},
            {"path": "frontend/lib/lang.ts", "what": "2 ภาษาในบรรทัดเดียว: <code>tr(\"ไทย\", \"English\")</code> แอปจริงเป็นไทย เดโมเป็นอังกฤษ ข้อความคู่กันเลยไม่มีทางแก้ภาษาเดียวแล้วลืมอีกภาษา"},
            {"path": "frontend/app/globals.css", "what": "สีทุกสีของแอปเป็นตัวแปร (<code>--card</code>, <code>--primary</code>, ...) แล้วเปิดให้ Tailwind ใช้เป็น class (<code>bg-card</code>) กับ animation ทั้งหมด <b>ระวังชื่อ keyframes ซ้ำกับของ Tailwind</b> (bounce, spin, ping, pulse)"},
            {"path": "frontend/components/art/index.tsx", "what": "ตัวห่อภาพ SVG (ภาพกิจกรรม, หัว Scout, Scout ทั้งตัว) จำ object <code>{ __html }</code> ไว้ใช้ซ้ำ เพราะ React 19 วาด SVG ใหม่ทุกครั้งที่ได้ object ใหม่ แม้ข้อความข้างในเหมือนเดิม และภาพเล็กในรายการหยุดนิ่ง ขยับเฉพาะภาพใหญ่ (<code>live</code>)"},
            {"path": "frontend/components/art/EventPicture.tsx", "what": "รูปของงาน: รูปจริงจากเว็บผู้จัด (og:image) ถ้ามี ไม่มีหรือโหลดไม่ได้ก็ใช้ภาพวาดตามหมวด งานน่าสงสัยไม่โชว์รูปจริง"},
            {"path": "frontend/components/Waiting.tsx", "what": "หน้าระหว่างรอ: กล่องเทารูปร่างเหมือนเนื้อหา รอเกิน 3 วิ = บอกว่า Scout กำลังตื่น, พลาด = บอกเหตุผล + ปุ่มลองใหม่"},
            {"path": "frontend/components/FirstSite.tsx", "what": "การ์ดในหน้าแรกตอนยังไม่มีเว็บที่ติดตาม: เพิ่มเว็บข่าวสัมมนา มฟล. ได้ในคลิกเดียว (user กดเอง Scout ไม่เริ่มเอง)"},
            {"path": "frontend/components/DesktopHome.tsx", "what": "หน้าแรกบนคอม: กราฟงานที่ยังสมัครได้, รายการแบ่งกลุ่ม (ใกล้ปิด / เปิดรับ / ไม่แนะนำ) พร้อมหัวใจ และการ์ดสรุป ตัวเลขคำนวณใน <code>lib/desktopView.ts</code>"},
            {"path": "frontend/lib/eventView.ts", "what": "หน้าตาของงาน: ภาพและสีต่อหมวด, ป้ายด้านขวา, 3 ช่องข้อมูล, เช็กงานน่าสงสัยด้วยโค้ดธรรมดา และเหตุผลของ Scout 1 บรรทัด ใช้ร่วมกันทุกหน้า เลยพูดเหมือนกันเสมอ"},
            {"path": "frontend/lib/format.ts", "what": "แปลงวันที่, ชื่อหมวด/lane และคำอธิบาย kind ของ timeline ให้คนอ่าน (ไทย หรืออังกฤษใน demo)"},
            {"path": "frontend/lib/types.ts", "what": "type ของ TypeScript ที่ตรงกับ schemas.py ฝั่ง backend (EventOut, AgentAction, ...) ถ้า backend เปลี่ยนรูปข้อมูล ต้องแก้ที่นี่ด้วย"},
            {"path": "frontend/app/layout.tsx", "what": "โครงหลักของทุกหน้า: font IBM Plex Sans Thai (next/font โหลดตอน build ไม่เรียก Google ตอนผู้ใช้เปิด), metadata สำหรับติดตั้งเป็นแอปบนมือถือ (PWA), ห่อทุกหน้าด้วย AppShell"},
            {"path": "frontend/components/AppShell.tsx", "what": "กรอบรอบทุกหน้า: เมนูล่าง 4 แท็บ (มือถือ) หรือแถบซ้าย (คอม), แถบ “โหมดตัวอย่าง” เมื่ออยู่ใน demo หน้า login/onboarding ไม่มีเมนู"},
            {"path": "frontend/app/scout/page.tsx", "what": "หน้าแชทกับ Scout: Scout ทักก่อนด้วยสรุปวันนี้ → งานด่วนที่สุด 1 ใบ → เรื่องที่รอเราตอบ → แชท ถามว่า “Scout ทำอะไรไปบ้าง?” ได้ timeline จริงพร้อมปุ่มเลิกทำ = แนวคิด agent-first"},
            {"path": "frontend/app/login/page.tsx", "what": "หน้า login: บอกว่า Scout ทำอะไร + checkbox consent (PDPA) + ปุ่ม Google จำ checkbox ไว้ใน localStorage ก่อนไป Google เพราะ state ของ React หายตอนออกจากหน้า แล้วส่ง consent ไป server ตอนกลับมา"},
            {"path": "frontend/app/onboarding/page.tsx", "what": "ตั้งโปรไฟล์ (ระดับ, ปี, สาขา, ปีเกิด, สัญชาติ, งบ) ข้อความบอกว่าทำไมถาม เพราะ eligibility.py ใช้ค่าพวกนี้เทียบ"},
            {"path": "frontend/app/settings/page.tsx", "what": "ตั้งค่า (เปิดจากเฟืองในหน้า Scout): บัญชี, การ์ด LINE, เว็บที่ติดตาม (ใส่ URL + pattern), ลบบัญชี (DELETE /me = ลบจริง)"},
            {"path": "frontend/components/LineCard.tsx", "what": "การ์ดเชื่อม LINE: ขอรหัส 6 หลัก, ปุ่มเพิ่มเพื่อน/เปิด LINE พร้อมรหัส, ถาม backend ทุก 3 วินาทีว่าใช้รหัสแล้วหรือยัง กฎทั้งหมดอยู่ backend การ์ดนี้แค่แสดง"},
            {"path": "frontend/app/applied/page.tsx", "what": "Saved: งานที่เก็บไว้แบ่งตามขั้นการสมัคร ปุ่มเดียวเลื่อนไปขั้นถัดไป"},
            {"path": "frontend/app/calendar/page.tsx", "what": "ปฏิทินรายเดือนมีจุดสีในวันที่มีงาน กดวันเพื่อดูรายการ เพิ่มลง Google Calendar ได้หลังยืนยัน แล้วเปิด Google Calendar ให้เรากด Save เอง"},
            {"path": "frontend/app/discover/page.tsx", "what": "ลิงก์เก่าก่อน redesign ตอนนี้พาไปหน้าแรก"},
            {"path": "frontend/app/events/[id]/page.tsx", "what": "รายละเอียดงาน: วันสำคัญ, เหตุผลที่ Scout แนะนำ, ลิงก์ต้นฉบับ + ลิงก์สมัคร (นักศึกษากดสมัครเอง Scout ไม่สมัครแทน)"},
            {"path": "frontend/app/profile/page.tsx", "what": "โปรไฟล์: ข้อมูลที่ Scout ใช้เช็กสิทธิ์ + ครบกี่ % + ปุ่มแก้ไข"},
            {"path": "frontend/app/wake/route.ts", "what": "ไม่ใช่หน้าเว็บ แต่เป็น <b>route handler</b> (โค้ดที่รันบน server ของ Vercel): GitHub Actions เรียก <code>/wake</code> แล้วมันไปเคาะ <code>/health</code> ของ backend ให้ตื่น ตอบกลับว่า <code>{ awake: true/false }</code>"},
            {"path": "frontend/app/demo/page.tsx", "what": "แค่เปิดโหมด demo แล้วพาไปหน้าแรก ลิงก์นี้คือที่แชร์ให้กรรมการ"},
        ],
        "exercise": """<p>เพิ่มแท็บ “ออนไลน์” ในหน้าแรก แก้ <code>frontend/lib/deck.ts</code> 3 จุด: เพิ่ม <code>"online"</code> ใน type <code>TabId</code>, เพิ่มแท็บใน <code>listTabs</code> และเพิ่มบรรทัดนี้ใน <code>listRows</code></p>
<pre class="code" style="padding:10px 16px">if (tab === "online") rows = rows.filter((e) => e.event.is_online === true);</pre>
<p>รัน <code>npm run dev</code> เปิด <code>http://localhost:3000/demo</code> แล้วลองกดแท็บใหม่ จะเห็นว่าแท็บทำงานเลยโดยไม่ได้แตะกฎใน <code>page.tsx</code> แต่เส้นสีฟ้าใต้แท็บจะกว้างไม่พอดี เพราะ page.tsx เขียนไว้ว่ามี 3 แท็บ (<code>grid-cols-3</code>, <code>w-1/3</code>) ลองหาแล้วแก้เป็น 4 ดู (เสร็จแล้วจะเก็บหรือ <code>git checkout</code> ทิ้งก็ได้)</p>""",
    }
    return [fe]
