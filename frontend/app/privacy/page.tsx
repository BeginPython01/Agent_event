// Privacy notice (PDPA). Plain words, short, so people actually read it.
import { Card } from "@/components/ui";

export default function Privacy() {
  return (
    <Card className="mx-auto flex max-w-2xl flex-col gap-3 text-sm">
      <h1 className="text-2xl font-bold">นโยบายความเป็นส่วนตัว (ฉบับ 2026-11)</h1>
      <h2 className="text-base font-bold">Scout เก็บอะไร</h2>
      <ul className="list-disc pl-5">
        <li>ข้อมูลโปรไฟล์ที่คุณกรอก (ปีเกิด สัญชาติ ระดับการศึกษา สาขา งบ ความสนใจ) ใช้เช็กว่าคุณสมัครกิจกรรมไหนได้</li>
        <li>เว็บที่คุณให้ติดตาม และกิจกรรมที่ AI แกะได้</li>
        <li>จากอีเมล: เก็บเฉพาะสิ่งที่แกะได้ (หมวด, ชื่องาน, วันที่) และรหัสอีเมลไว้ลิงก์กลับ <b>ไม่เก็บเนื้อหาอีเมล</b></li>
        <li>บันทึกสิ่งที่ Scout ทำ (timeline) เพื่อให้คุณตรวจสอบและเลิกทำได้</li>
      </ul>
      <h2 className="text-base font-bold">Scout ไม่ทำอะไร</h2>
      <ul className="list-disc pl-5">
        <li>ไม่ส่งอีเมล ไม่สมัคร ไม่จ่ายเงิน และไม่ login เว็บอื่นแทนคุณ</li>
        <li>ไม่แก้นัดที่คุณสร้างเองในปฏิทิน</li>
        <li>ไม่ขายหรือแชร์ข้อมูลให้ใคร</li>
      </ul>
      <h2 className="text-base font-bold">สิทธิ์ของคุณ</h2>
      <p>ลบบัญชีได้ทุกเมื่อที่ ตั้งค่า → ลบบัญชีและข้อมูลทั้งหมด ข้อมูลทุกอย่างจะถูกลบทันที</p>
      <p className="text-muted">Scout เป็นโปรเจกต์นักศึกษา ใช้ Claude (Anthropic) ช่วยอ่านข้อความ</p>
    </Card>
  );
}
