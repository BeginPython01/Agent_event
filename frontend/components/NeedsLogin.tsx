import Link from "next/link";
import { Card } from "./ui";

export default function NeedsLogin() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">ยังไม่ได้เข้าสู่ระบบ</h2>
      <p className="text-sm text-muted">ไปที่ตั้งค่าเพื่อสร้างบัญชีทดลอง (Google login จะมาในขั้นถัดไป)</p>
      <Link href="/settings" className="self-start rounded-full bg-primary px-4 py-2.5 text-[13px] font-bold text-primary-ink">
        ไปที่ตั้งค่า
      </Link>
    </Card>
  );
}
