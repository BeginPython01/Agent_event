// What the Profile page shows, as plain data (no React), so a redesign can reuse it.
// Each row says what Scout knows and, when it's missing, why it matters.

import type { StudyLevel, UserProfile } from "./types";

const LEVEL_TH: Record<StudyLevel, string> = {
  high_school: "ม.ปลาย", vocational: "ปวช./ปวส.", undergraduate: "ป.ตรี", postgraduate: "ป.โท+",
  working: "ทำงานแล้ว", other: "อื่นๆ",
};

export interface ProfileRow { label: string; value: string | null }

/** Age this year from the birth year (events usually say "age 18-25"). */
export function ageOf(birthYear: number | null, today = new Date()): number | null {
  return birthYear ? today.getFullYear() - birthYear : null;
}

export function levelText(p: UserProfile): string | null {
  if (!p.level) return null;
  const level = LEVEL_TH[p.level] ?? p.level;
  return p.year_of_study ? `${level} ปี ${p.year_of_study}` : level;
}

export function budgetText(maxFee: number | null): string {
  if (maxFee === null) return "ไม่จำกัด";
  return maxFee === 0 ? "ฟรีเท่านั้น" : `ไม่เกิน ${maxFee.toLocaleString("th-TH")}฿`;
}

/** The rows Scout uses to check if you can join an event. null value = not filled in yet. */
export function profileRows(p: UserProfile): ProfileRow[] {
  const age = ageOf(p.birth_year);
  return [
    { label: "อายุ", value: age !== null ? `${age} ปี` : null },
    { label: "ระดับชั้น", value: levelText(p) },
    { label: "สาขา", value: p.major },
    { label: "มหาวิทยาลัย", value: p.university },
    { label: "สัญชาติ", value: p.nationality },
    { label: "งบค่าสมัคร", value: budgetText(p.max_fee) },
  ];
}

/** How complete the profile is, 0-100. More filled in = fewer "unsure" events. */
export function completeness(p: UserProfile): number {
  const filled = profileRows(p).filter((r) => r.value !== null).length + (p.interests.length ? 1 : 0);
  return Math.round((filled / 7) * 100);
}
