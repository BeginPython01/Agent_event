"use client";
// Login page (mockup "1 · Login"): what Scout does + PDPA consent + sign in.
//
// With Supabase set up, the button goes to Google and comes back to this page.
// Without it (no env values), the button creates a test account instead.
//
// Why remember the checkbox in localStorage: going to Google leaves our page, so
// React state is lost. We note "agreed" before leaving and send it to the server
// when Google sends the user back here.

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckIcon, SparkIcon } from "@/components/Icons";
import { ScoutMascot } from "@/components/art";
import { ErrorBox } from "@/components/ui";
import { api, setUserId, wakeServer } from "@/lib/api";
import { supabase } from "@/lib/supabase";

const CONSENT_KEY = "scout-consent-pending";

function remember(key: string, value: string | null) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    /* storage blocked: the server check below still asks for consent */
  }
}

function recall(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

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

  // true when Google already signed the user in, but we have no consent on record yet
  const [needsConsentOnly, setNeedsConsentOnly] = useState(false);

  /** After login: record consent (if new), then go to profile setup or home. */
  const finish = async () => {
    const onServer = await api.getConsent();
    if (!onServer) {
      if (recall(CONSENT_KEY) !== "yes") {
        setNeedsConsentOnly(true); // signed in, but never ticked the box (e.g. another browser)
        setBusy(false);
        return;
      }
      await api.consent(); // record the PDPA consent on the server, not only in the browser
    }
    remember(CONSENT_KEY, null);
    const profile = await api.profile();
    router.replace(profile.level === null && profile.birth_year === null ? "/onboarding" : "/");
  };

  // Wake the free server while the user is still reading this page, so the login itself feels quick.
  useEffect(() => { wakeServer(); }, []);

  // Coming back from Google: Supabase reads the login from the URL, then we finish.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setBusy(true);
        finish().catch((e) => { setError(e instanceof Error ? e.message : String(e)); setBusy(false); });
      }
    });
    // finish only uses stable things (router, setters); run once on page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = async () => {
    setBusy(true);
    setError(null);
    try {
      if (needsConsentOnly) {
        remember(CONSENT_KEY, "yes");
        await finish();
      } else if (supabase) {
        remember(CONSENT_KEY, "yes");
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/login` },
        });
        if (oauthError) throw oauthError;
        // the browser now leaves for Google; nothing more to do here
      } else {
        const { id } = await api.createUser(); // test account (Supabase not set up)
        setUserId(String(id));
        await api.consent();
        router.push("/onboarding");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const label = !consent
    ? "กรุณายอมรับนโยบายก่อน"
    : busy
      ? "กำลังเข้าสู่ระบบ…"
      : needsConsentOnly
        ? "ยอมรับและไปต่อ"
        : "เข้าสู่ระบบด้วย Google";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-md flex-col gap-6 py-4">
      <div className="flex items-center gap-3">
        <ScoutMascot face="grin" className="waving h-[72px] w-[64px]" />
        <span className="text-xl font-bold">Scout</span>
        <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-on-color">AI</span>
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
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[13px] font-extrabold text-on-color">G</span>
          {label}
        </button>
        {!supabase && (
          <p className="text-center text-[11px] text-muted">โหมดทดลอง: ปุ่มนี้สร้างบัญชีทดสอบ ยังไม่เชื่อม Google จริง</p>
        )}
        <a href="/demo" className="text-center text-[13px] font-semibold text-link">ขอดูตัวอย่างก่อน (ไม่ต้อง login)</a>
      </div>
    </div>
  );
}
