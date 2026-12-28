// Shown for an address that doesn't exist (404), in the app's own look, with a way back.
import Link from "next/link";
import { ScoutLogo } from "@/components/art";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-20 text-center">
      <ScoutLogo face="unsure" className="h-24 w-[88px]" />
      <h1 className="text-2xl font-semibold">หาหน้านี้ไม่เจอ</h1>
      <p className="text-sm text-muted">ลิงก์อาจผิด หรือหน้านี้ถูกย้ายไปแล้ว</p>
      <Link href="/" className="mt-2 flex h-[46px] items-center rounded-[14px] bg-primary px-6 font-semibold text-white transition-transform active:scale-[0.96]">กลับหน้า Home</Link>
    </div>
  );
}
