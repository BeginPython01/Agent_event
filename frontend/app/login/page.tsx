"use client";
// Login page (mockup "1 · Login"): what Scout does + PDPA consent + sign in.
//
// For now "เข้าสู่ระบบด้วย Google" creates a test account. When Supabase is set up
// (Phase 4d) only signIn() below changes; the page stays the same.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, SparkIcon } from "@/components/Icons";
import { ErrorBox } from "@/components/ui";
import { api, setUserId } from "@/lib/api";

const FEATURES = [
  { title: "AI อ่านเว็บและอีเมลให้", text: "แกะ deadline วันจัด ค่าสมัคร และเงื่อนไข จากเว็บที่คุณเลือก", tone: "bg-reason-bg text-link", Icon: SparkIcon },
  { title: "จัดปฏิทินให้ แต่ถามก่อนเสมอ", text: "ใส่นัดเป็นร่าง ย้ายนัดเมื่อผู้จัดเลื่อน และเลิกทำได้ทุกอย่าง", tone: "bg-teal-bg text-teal", Icon: CheckIcon },
  { title: "ไม่แน่ใจ = บอกเหตุผล", text: "ไม่ตัดกิจกรรมทิ้งเอง และไม่สมัครหรือจ่ายเงินแทนคุณ", tone: "bg-ochre-bg text-ochre", Icon: CheckIcon },
];

export default function Login() {
  const router = useRouter();
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const { id } = await api.createUser(); // TODO(4d): replace with Supabase Google sign-in
      setUserId(String(id));
      await api.consent(); // record the PDPA consent on the server, not only in the browser
      router.push("/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-md flex-col gap-6 py-4">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-11 w-11 rounded-full shadow-[0_2px_10px_rgba(129,90,221,0.45)]"
          style={{ background: "radial-gradient(ellipse at 32% 24%, #faf7fe 5%, #72ecf1 25%, transparent 58%), radial-gradient(ellipse at 67% 54%, #e1b7f9, #815add 55%, #353467 79%)" }} />
        <span className="text-lg font-extrabold">Scout</span>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">ผู้ช่วย AI ที่คอยตามกิจกรรมมหาลัยให้คุณ</h1>
        <p className="text-[15px] text-muted">Scout อ่านเว็บข่าวและอีเมลงานที่คุณสมัครไว้ทุกวัน เช็กว่าคุณสมัครได้ไหม แล้วจัดปฏิทินให้</p>
      </div>

      <ul className="flex flex-col gap-3">
        {FEATURES.map(({ title, text, tone, Icon }) => (
          <li key={title} className="flex items-start gap-3 rounded-[18px] border border-line bg-card p-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span>
            <span className="text-sm">
              <b className="font-bold">{title}</b>
              <br />
              <span className="text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="glass mt-auto flex flex-col gap-3 rounded-[22px] p-4">
        <label className="flex cursor-pointer items-start gap-3 text-[13px]">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]" />
          <span>
            ฉันยอมรับ <a href="/privacy" className="font-bold text-link underline">นโยบายความเป็นส่วนตัว</a>:
            Scout เก็บเฉพาะข้อมูลที่ใช้เช็กคุณสมบัติ ไม่เก็บเนื้อหาอีเมล และลบบัญชีได้ทุกเมื่อ
          </span>
        </label>
        {error && <ErrorBox message={error} />}
        <button type="button" onClick={signIn} disabled={!consent || busy}
          className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-primary text-[15px] font-bold text-primary-ink disabled:bg-inner disabled:text-muted">
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[13px] font-extrabold text-[#14161f]">G</span>
          {consent ? (busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบด้วย Google") : "กรุณายอมรับนโยบายก่อน"}
        </button>
        <p className="text-center text-[11px] text-muted">โหมดทดลอง: ปุ่มนี้สร้างบัญชีทดสอบ ยังไม่เชื่อม Google จริง</p>
      </div>
    </div>
  );
}
