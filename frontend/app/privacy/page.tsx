"use client";
// Privacy notice (PDPA + Google sign-in). Plain words, short, so people actually read it.
// Public page (no login): Google's OAuth "Branding" settings link here, and Google checks it
// before the app can be published for everyone. Thai first, English below for Google/judges.
// In the demo only the English part shows. (Client page: only the browser knows it is the demo.)
import { Card } from "@/components/ui";
import { isEnglish, tr } from "@/lib/lang";

export default function Privacy() {
  return (
    <Card className="mx-auto flex max-w-2xl flex-col gap-3 text-sm">
      {!isEnglish() && <>
      <h1 className="text-2xl font-bold">นโยบายความเป็นส่วนตัว (ฉบับ 2026-12)</h1>
      <h2 className="text-base font-bold">Scout เก็บอะไร</h2>
      <ul className="list-disc pl-5">
        <li>จาก Google login: ชื่อ อีเมล และรหัสบัญชี ใช้แค่ระบุตัวคุณ</li>
        <li>ข้อมูลโปรไฟล์ที่คุณกรอก (ปีเกิด สัญชาติ ระดับการศึกษา สาขา งบ ความสนใจ) ใช้เช็กว่าคุณสมัครกิจกรรมไหนได้</li>
        <li>เว็บที่คุณให้ติดตาม และกิจกรรมที่ AI แกะได้</li>
        <li>จากอีเมล: เก็บเฉพาะสิ่งที่แกะได้ (หมวด, ชื่องาน, วันที่) และรหัสอีเมลไว้ลิงก์กลับ <b>ไม่เก็บเนื้อหาอีเมล</b></li>
        <li>ถ้าเชื่อม LINE: เก็บรหัสผู้ใช้ LINE ไว้ส่งสรุปตอนเช้า <b>ไม่เก็บข้อความที่คุณพิมพ์ใน LINE</b></li>
        <li>บันทึกสิ่งที่ Scout ทำ (timeline) เพื่อให้คุณตรวจสอบและเลิกทำได้</li>
        <li>ข้อความที่คุยกับ Scout ในแชท ส่งให้ AI ตอบแล้วไม่ได้เก็บไว้</li>
      </ul>
      <h2 className="text-base font-bold">Scout ไม่ทำอะไร</h2>
      <ul className="list-disc pl-5">
        <li>ไม่ส่งอีเมล ไม่สมัคร ไม่จ่ายเงิน และไม่ login เว็บอื่นแทนคุณ</li>
        <li>ไม่แก้นัดที่คุณสร้างเองในปฏิทิน</li>
        <li>ไม่ขายหรือแชร์ข้อมูลให้ใคร ไม่ใช้ข้อมูลทำโฆษณา</li>
      </ul>
      <h2 className="text-base font-bold">สิทธิ์ของคุณ</h2>
      <p>ลบบัญชีได้ทุกเมื่อที่ ตั้งค่า → ลบบัญชีและข้อมูลทั้งหมด ข้อมูลทุกอย่างจะถูกลบทันที เลิกเชื่อม LINE ได้ที่หน้าตั้งค่าหรือ block Scout ใน LINE</p>

      <hr className="my-2 border-line" />
      </>}

      <h2 className="text-lg font-bold">Privacy policy (English)</h2>
      <p><b>What Scout stores:</b> your name, email and account id from Google sign-in (only to know who you are);
        the profile you fill in (birth year, nationality, study level, major, budget, interests) to check which events you can join;
        the pages you ask Scout to watch and the events it finds; from email, only the extracted facts (category, title, dates) and the
        message id, never the email body; your LINE user id if you link LINE (never what you type there); and a timeline of
        Scout&apos;s actions so you can check and undo them. Chat messages are sent to the AI to get an answer and are not stored.</p>
      <p><b>What Scout never does:</b> send email, apply, pay, or log in to other sites for you; edit calendar events you made yourself;
        sell or share your data, or use it for ads.</p>
      <p><b>Your rights:</b> delete your account and all data at any time in Settings → delete account. Unlink LINE in Settings or by blocking Scout on LINE.</p>
      <p><b>Service providers:</b> Supabase (sign-in and database), Render and Vercel (hosting), Anthropic Claude (reading text), LINE (messages).</p>

      <p className="text-muted">{tr("Scout เป็นโปรเจกต์นักศึกษา (YAI 2026/27) · ", "")}Scout is a student project.</p>
    </Card>
  );
}
