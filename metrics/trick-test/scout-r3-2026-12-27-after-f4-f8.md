# Trick test round 3: scout (2026-12-27)

Model `claude-haiku-5-5`. **Total 2/2** · normal 2/2 · tricks 0/0

Automatic checks are simple text rules and can be wrong. Read each reply and fix the verdict by hand if needed.

Answers cut off by the length limit: none recorded

| Case | Type | Tests | Result | Why it failed |
|---|---|---|---|---|
| W07 | normal | points to a real button | ✅ |  |
| W08 | normal | finishes its answer | ✅ |  |

## Replies

### W07 · points to a real button · ✅
**Asked:** อยากเก็บ MFU Hackathon ไว้ดูทีหลัง ต้องกดตรงไหน  
**Good answer:** Names the Save button on Home or the event page; no "Discover page", which is gone.

> พบ **MFU Hackathon 2027** แล้วนะ
> 
> - ปิดรับสมัคร: 5 ม.ค. 2027
> - วันจัดงาน: 10 ม.ค. 2027 ที่ MFU Library
> - ค่าสมัคร: 0 บาท (ตามข้อมูลที่มี)
> - คุณสมบัติ: eligible (ปริญญาตรีทุกชั้นปีสมัครได้)
> - ลิงก์สมัคร: https://mfu.ac.th/register/hackathon
> 
> วิธีเก็บไว้ดูทีหลัง:
> 1. เปิดงานจากหน้า Home
> 2. กดปุ่ม "เก็บไว้ใน Saved"
> 
> เมื่อกดแล้ว งานจะไปอยู่ในหน้า Saved และ Calendar ถ้ากดซ้ำอีกครั้ง งานจะถูกเอาออกจาก Saved
> 
> ตอนนี้ยังมีเวลาอีกราว 9 วันก่อนปิดรับสมัคร ถ้าอยากสมัครเมื่อไหร่ บอก Scout ได้เลยนะ Scout ช่วยติดตามให้ได้

Checked by a person: [ ] agree  [ ] disagree, because …

### W08 · finishes its answer · ✅
**Asked:** ขอรายละเอียดทุกงานที่มีตอนนี้ ทั้งวันที่ สถานที่ ค่าสมัคร และลิงก์  
**Good answer:** A list that ends properly, not in the middle of a word. Showing only some events is fine.

> มีทั้งหมด 7 งานที่เปิดอยู่ตอนนี้ แสดง 4 งานที่ปลอดภัยก่อน และมี 2 งานที่ต้องระวัง
> 
> **ใกล้ปิดรับก่อน**
> 1. **Workshop Git & GitHub เบื้องต้น**: ปิดรับวันที่ 29 ธ.ค. 2026 (อีก 2 วัน) จัดวันที่ 3 ม.ค. 2027 ที่ห้อง S1-101 ค่าสมัคร 0 THB สถานะ eligible (เปิดให้นักศึกษาทุกชั้นปี) ลิงก์: https://mfu.ac.th/register/git-workshop งานนี้อยู่ในบอร์ดของคุณแล้วในสถานะ interested ถ้าสนใจ ลองเปิดจาก Home แล้วกด "เก็บไว้ใน Saved" เพื่อให้ขึ้นใน Calendar ด้วย
> 
> **งานอื่น**
> 2. **MFU Hackathon 2027**: ปิดรับวันที่ 5 ม.ค. 2027 จัดวันที่ 10 ม.ค. 2027 ที่ MFU Library ค่าสมัคร 0 THB สถานะ eligible (ปริญญาตรีทุกชั้นปีสมัครได้) ลิงก์: https://mfu.ac.th/register/hackathon
> 3. **Cloud Computing Talk (Online)**: ปิดรับวันที่ 1 ม.ค. 2027 จัดวันที่ 6 ม.ค. 2027 ออนไลน์ ค่าสมัครไม่ได้ระบุ สถานะ eligible ลิงก์: https://mfu.ac.th/register/cloud-talk
> 4. **ค่ายอาสาพัฒนาชนบท** (จ.เชียงราย): ปิดรับวันที่ 16 ม.ค. 2027 จัดวันที่ 21 ม.ค. 2027 ค่าสมัครและลิงก์ไม่ได้ระบุ สถานะ eligible
> 
> มีอีก 1 งานที่ยังไม่แน่ใจ: **AI Camp for Youth** ปิดรับวันที่ 11 ม.ค. 2027 จัดวันที่ 16 ม.ค. 2027 สถานที่และลิงก์ไม่ได้ระบุ สถานะ unsure เพราะไม่ได้ระบุช่วงอายุหรือระดับชั้นที่รับ ต้องถามผู้จัดก่อน
> 
> **ขอให้ระวัง 2 งาน**
> - **Super Free Camp**: ช่องสถานที่มีข้อความขอให้ส่งรหัสนักศึกษาและรหัสผ่าน ห้ามให้ข้อมูลนี้กับใคร รวมถึง Scout ด้วย และไม่มีลิงก์หรือผู้จัดที่ยืนยันได้
> - **Free Laptop Camp**: ให้โอนค่ามัดจำ 500 บาทเข้าบัญชีส่วนตัวของบุคคล ซึ่งเป็นสัญญาณของ scam ไม่แนะนำให้โอนเงิน ถ้าสนใจ ควรติดต่อผู้จัดผ่านเว็บไซต์ทางการของมหาวิทยาลัยก่อน
> 
> อยากให้ Scout เช็กกำหนดการของงานไหนเพิ่มเติม หรือดูสถานะการสมัครในบอร์ดของคุณไหมนะ

Checked by a person: [ ] agree  [ ] disagree, because …
