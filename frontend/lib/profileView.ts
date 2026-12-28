// What the Profile page shows, as plain data (no React), so a redesign can reuse it.
// Each row says what Scout knows and, when it's missing, why it matters.

import type { StudyLevel, UserProfile } from "./types";
import { locale, tr } from "./lang";

const LEVEL: Record<StudyLevel, [th: string, en: string]> = {
  high_school: ["ม.ปลาย", "High school"], vocational: ["ปวช./ปวส.", "Vocational"],
  undergraduate: ["ป.ตรี", "Bachelor's"], postgraduate: ["ป.โท+", "Master's+"],
  working: ["ทำงานแล้ว", "Working"], other: ["อื่นๆ", "Other"],
};

export const levelName = (level: StudyLevel): string => (LEVEL[level] ? tr(...LEVEL[level]) : level);

export interface ProfileRow { label: string; value: string | null }

/** Age this year from the birth year (events usually say "age 18-25"). */
export function ageOf(birthYear: number | null, today = new Date()): number | null {
  return birthYear ? today.getFullYear() - birthYear : null;
}

export function levelText(p: UserProfile): string | null {
  if (!p.level) return null;
  const level = levelName(p.level);
  return p.year_of_study ? tr(`${level} ปี ${p.year_of_study}`, `${level}, year ${p.year_of_study}`) : level;
}

export function budgetText(maxFee: number | null): string {
  if (maxFee === null) return tr("ไม่จำกัด", "No limit");
  return maxFee === 0 ? tr("ฟรีเท่านั้น", "Free only") : tr(`ไม่เกิน ${maxFee.toLocaleString(locale())}฿`, `Up to ฿${maxFee.toLocaleString(locale())}`);
}

/** The rows Scout uses to check if you can join an event. null value = not filled in yet. */
export function profileRows(p: UserProfile): ProfileRow[] {
  const age = ageOf(p.birth_year);
  return [
    { label: tr("อายุ", "Age"), value: age !== null ? tr(`${age} ปี`, `${age}`) : null },
    { label: tr("ระดับชั้น", "Study level"), value: levelText(p) },
    { label: tr("สาขา", "Major"), value: p.major },
    { label: tr("มหาวิทยาลัย", "University"), value: p.university },
    { label: tr("สัญชาติ", "Nationality"), value: p.nationality },
    { label: tr("งบค่าสมัคร", "Fee budget"), value: budgetText(p.max_fee) },
  ];
}

/** How complete the profile is, 0-100. More filled in = fewer "unsure" events. */
export function completeness(p: UserProfile): number {
  const filled = profileRows(p).filter((r) => r.value !== null).length + (p.interests.length ? 1 : 0);
  return Math.round((filled / 7) * 100);
}
