// How an event LOOKS on a v3 card: its picture colors, the small peach line above the
// title (kicker), and Scout's one-line reason. Shared by the home deck and the detail page,
// so both always say the same thing.

import { CATEGORY_TH, daysUntil, thaiDate } from "./format";
import type { EventOut } from "./types";

/** Events have no photo yet, so each category gets its own colors + 3D shapes. */
export interface Art {
  bg: string; // the card's background
  sphere: string; // the floating ball
  cube: string; // the floating rounded square
}

const ART: Record<string, Art> = {
  workshop: {
    bg: "radial-gradient(circle at 25% 20%, #7b6cf6 0%, transparent 45%), radial-gradient(circle at 85% 60%, #19b5c4 0%, transparent 50%), linear-gradient(160deg,#2a2160,#0b1e2a)",
    sphere: "radial-gradient(circle at 32% 28%,#ffffff,#c6beff 25%,#6c5ce7 65%,#2a1f80)",
    cube: "linear-gradient(140deg,#7ff3ff,#13909c)",
  },
  hackathon: {
    bg: "radial-gradient(circle at 75% 25%, #e84393 0%, transparent 45%), radial-gradient(circle at 20% 70%, #6c5ce7 0%, transparent 45%), linear-gradient(160deg,#2a0f2a,#0a0614)",
    sphere: "radial-gradient(circle at 32% 28%,#ffffff,#ffc2e2 25%,#e84393 65%,#6b0f3f)",
    cube: "linear-gradient(140deg,#c7b8ff,#5b47d6)",
  },
  competition: {
    bg: "radial-gradient(circle at 70% 18%, #ffb547 0%, transparent 40%), radial-gradient(circle at 20% 55%, #ff5e62 0%, transparent 45%), linear-gradient(170deg,#3a1410,#120808)",
    sphere: "radial-gradient(circle at 32% 28%,#ffffff,#ffe0a3 25%,#ff9a3c 65%,#8a3a0a)",
    cube: "linear-gradient(140deg,#ff8fa3,#b3263e)",
  },
  camp: {
    bg: "radial-gradient(circle at 30% 25%, #2bb673 0%, transparent 45%), radial-gradient(circle at 80% 70%, #f5d06a 0%, transparent 40%), linear-gradient(160deg,#0b2a1a,#050f0a)",
    sphere: "radial-gradient(circle at 32% 28%,#ffffff,#c9ffe3 25%,#2bb673 65%,#0b4a2a)",
    cube: "linear-gradient(140deg,#ffe8a3,#c99a1c)",
  },
  talk: {
    bg: "radial-gradient(circle at 30% 30%, #2f80ed 0%, transparent 45%), radial-gradient(circle at 80% 75%, #56ccf2 0%, transparent 40%), linear-gradient(160deg,#0b1a3a,#050a14)",
    sphere: "radial-gradient(circle at 32% 28%,#ffffff,#bfe3ff 25%,#2f80ed 65%,#0b2e6b)",
    cube: "linear-gradient(140deg,#b6f0ff,#3a8fb7)",
  },
};
const OTHER_ART: Art = {
  bg: "radial-gradient(circle at 30% 25%, #ffc58a 0%, transparent 42%), radial-gradient(circle at 80% 70%, #b86a2a 0%, transparent 45%), linear-gradient(160deg,#2a1a0e,#0a0705)",
  sphere: "radial-gradient(circle at 32% 28%,#ffffff,#ffe2c2 25%,#ffc58a 65%,#8a4a14)",
  cube: "linear-gradient(140deg,#ffd9b0,#b86a2a)",
};

export function artFor(e: EventOut): Art {
  return ART[e.event.category] ?? OTHER_ART;
}

/** Days until the registration deadline, or null if the page didn't say. */
export function deadlineDays(e: EventOut): number | null {
  return e.event.registration_deadline ? daysUntil(e.event.registration_deadline) : null;
}

/** The short peach line above the title: the single most useful fact, in priority order. */
export function kicker(e: EventOut): string {
  const left = deadlineDays(e);
  if (e.eligibility.status === "unsure") return "ต้องเช็กก่อน";
  if (left !== null && left >= 0 && left <= 3) return left === 0 ? "ปิดรับวันนี้" : `ปิดรับใน ${left} วัน`;
  if (e.event.activity_hours) return `ได้ ${e.event.activity_hours} ชั่วโมง`;
  if (e.event.fee_amount === 0) return "ฟรี";
  return CATEGORY_TH[e.event.category] ?? "กิจกรรม";
}

/** "ศ. 12 ธ.ค. · อาคาร E-Park" style line. Missing values are left out, never guessed. */
export function whenWhere(e: EventOut): string {
  const ev = e.event;
  const parts = [
    ev.event_start ? thaiDate(ev.event_start) : "ไม่ระบุวันงาน",
    ev.is_online ? "ออนไลน์" : ev.location,
  ];
  return parts.filter(Boolean).join(" · ");
}

/** Scout's one-line reason. Uses the eligibility reasons from the backend (plain code, no LLM). */
export function scoutWhy(e: EventOut): string {
  const reasons = e.eligibility.reasons.join(" · ");
  const left = deadlineDays(e);
  const rush = left !== null && left >= 0 && left <= 3 ? " รีบหน่อยนะ ใกล้ปิดรับแล้ว" : "";
  if (e.eligibility.status === "unsure") return `ข้อมูลยังไม่พอจะบอกว่าสมัครได้ไหม: ${reasons || "ประกาศไม่ได้บอกเงื่อนไข"} ลองถามผู้จัดก่อนนะ`;
  return `${reasons || "ตรงกับโปรไฟล์ของคุณ"}${rush}`;
}
