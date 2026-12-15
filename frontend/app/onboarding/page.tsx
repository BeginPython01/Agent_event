"use client";
// Profile setup (mockup "2 · Profile"). These answers are what eligibility.py compares
// against each event, so the labels say why we ask.

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/Icons";
import { Card, ErrorBox } from "@/components/ui";
import { api, isSignedIn } from "@/lib/api";
import type { StudyLevel, UserProfile } from "@/lib/types";

const LEVELS: { id: StudyLevel; label: string }[] = [
  { id: "high_school", label: "ม.ปลาย" },
  { id: "vocational", label: "ปวช./ปวส." },
  { id: "undergraduate", label: "ป.ตรี" },
  { id: "postgraduate", label: "ป.โท+" },
];
const BUDGETS: { value: number | null; label: string }[] = [
  { value: 0, label: "ฟรีเท่านั้น" },
  { value: 500, label: "≤ 500฿" },
  { value: 1000, label: "≤ 1,000฿" },
  { value: null, label: "ไม่จำกัด" },
];
const TOPICS = ["AI", "Web", "Design", "Data", "Startup", "Robotics", "Game", "Cybersecurity", "IoT", "Mobile", "อาสา", "กีฬา"];

const EMPTY: UserProfile = {
  birth_year: null, university: "Mae Fah Luang University", level: "undergraduate", year_of_study: null,
  major: null, nationality: "ไทย", max_fee: null, interests: [],
};

export default function Onboarding() {
  const router = useRouter();
  const [p, setP] = useState<UserProfile>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    isSignedIn().then((ok) => {
      if (!ok) {
        router.replace("/login");
        return;
      }
      // Editing later from Settings: start from what's saved.
      api.profile().then((saved) => setP({ ...EMPTY, ...Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== null)) }))
        .catch(() => { /* new user: keep defaults */ });
    });
  }, [router]);

  // One small helper so every field updates the same object.
  const set = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => setP((old) => ({ ...old, [key]: value }));
  const toNumber = (text: string) => (text.trim() === "" ? null : Number(text));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // Thai users often type the Buddhist year (2550). Convert it, like the extractor does.
    const birth = p.birth_year && p.birth_year > 2400 ? p.birth_year - 543 : p.birth_year;
    try {
      await api.saveProfile({ ...p, birth_year: birth });
      // Opened from the Profile page: go back there to see the change. New user: go Home.
      const fromProfile = new URLSearchParams(window.location.search).get("from") === "profile";
      router.push(fromProfile ? "/profile" : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const input = "min-h-[44px] w-full rounded-xl border border-line bg-inner px-3 text-[15px]";
  const label = "flex flex-col gap-1.5 text-[13px] font-semibold";
  const pill = (on: boolean) =>
    `min-h-[42px] rounded-full border px-3.5 text-[13px] font-semibold ${on ? "border-transparent bg-pick text-pick-ink" : "border-line bg-transparent"}`;

  return (
    <form onSubmit={save} className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="flex flex-col gap-1.5 px-1">
        <p className="text-[13px] text-muted">ขั้นตอนสุดท้าย</p>
        <h1 className="text-2xl font-bold">บอก Scout เกี่ยวกับคุณ</h1>
        <p className="text-sm text-muted">ใช้เช็กว่าคุณสมัครกิจกรรมไหนได้ ไม่แสดงให้คนอื่นเห็น ข้ามช่องที่ไม่อยากบอกได้ (Scout จะตอบ “ไม่แน่ใจ” แทน)</p>
      </div>
      {error && <ErrorBox message={error} />}

      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>ปีเกิด (ค.ศ. หรือ พ.ศ.)
            <input className={input} inputMode="numeric" value={p.birth_year ?? ""} onChange={(e) => set("birth_year", toNumber(e.target.value))} placeholder="2007" />
          </label>
          <label className={label}>สัญชาติ
            <input className={input} value={p.nationality ?? ""} onChange={(e) => set("nationality", e.target.value || null)} />
          </label>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-[13px] font-semibold">ระดับการศึกษา</legend>
          <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-inner p-1">
            {LEVELS.map((l) => (
              <button key={l.id} type="button" aria-pressed={p.level === l.id} onClick={() => set("level", l.id)}
                className={`min-h-[40px] rounded-lg text-[13px] font-semibold ${p.level === l.id ? "bg-card shadow" : "text-muted"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-[2fr_1fr] gap-3">
          <label className={label}>สาขา
            <input className={input} value={p.major ?? ""} onChange={(e) => set("major", e.target.value || null)} placeholder="Software Engineering" />
          </label>
          <label className={label}>ชั้นปี
            <input className={input} inputMode="numeric" value={p.year_of_study ?? ""} onChange={(e) => set("year_of_study", toNumber(e.target.value))} />
          </label>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-bold">สนใจเรื่องอะไรบ้าง</h2>
          <p className="text-[13px] text-muted">เลือกได้หลายอัน</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const on = p.interests.includes(t);
            return (
              <button key={t} type="button" aria-pressed={on} className={pill(on)}
                onClick={() => set("interests", on ? p.interests.filter((x) => x !== t) : [...p.interests, t])}>
                {on && <CheckIcon />} {t}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-bold">งบค่าสมัครต่อกิจกรรม</h2>
          <p className="text-[13px] text-muted">กิจกรรมที่แพงกว่านี้จะขึ้นว่าสมัครไม่ได้</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BUDGETS.map((b) => (
            <button key={b.label} type="button" aria-pressed={p.max_fee === b.value} onClick={() => set("max_fee", b.value)} className={pill(p.max_fee === b.value)}>
              {b.label}
            </button>
          ))}
        </div>
      </Card>

      <button type="submit" className="min-h-[52px] rounded-2xl bg-primary text-[15px] font-bold text-primary-ink">บันทึกและเริ่มใช้ Scout</button>
    </form>
  );
}
