// How an event LOOKS ("Clean" design): its picture and color, the small chip on the right of
// a list row, the facts row, the scam check and Scout's one-line reason.
// Shared by the home list, the swipe cards, the detail page and the calendar, so every
// screen always says the same thing. No React here: a redesign can reuse all of it.

import type { ArtKey } from "@/components/art/svg";
import { CATEGORY_TH, daysUntil, thaiDate } from "./format";
import type { EventOut } from "./types";

/** Category colors from the design: blue, coral, mint, pink (+ violet for talks). */
const LOOK: Record<string, { art: ArtKey; color: string }> = {
  hackathon: { art: "hack", color: "#5B84FF" },
  workshop: { art: "work", color: "#FF8A7A" },
  camp: { art: "camp", color: "#4FD1A5" },
  competition: { art: "data", color: "#F5A3C7" },
  talk: { art: "talk", color: "#9B8CFF" },
  other: { art: "hack", color: "#5B84FF" },
};

/**
 * Scam check in plain code (no LLM), on what the page said about the event.
 * Real events never ask for a password, an ID card number, or money sent to a personal
 * account, so any of these words makes Scout warn instead of recommend.
 * Returns the reason in Thai, or null when nothing looks wrong.
 */
const SCAM_SIGNS: [RegExp, string][] = [
  [/รหัสผ่าน|password/i, "ขอรหัสผ่าน"],
  [/เลขบัตร|บัตรประชาชน|card number|เลขบัญชี/i, "ขอเลขบัตรหรือเลขบัญชี"],
  [/บัญชีส่วนตัว|โอน(เงิน|ค่า)?.{0,20}ก่อน|personal account/i, "ให้โอนเงินเข้าบัญชีส่วนตัวก่อน"],
];

export function scamWarning(e: EventOut): string | null {
  const ev = e.event;
  const text = [ev.name, ev.organizer, ev.location, ev.register_url].filter(Boolean).join(" ");
  const found = SCAM_SIGNS.filter(([re]) => re.test(text)).map(([, why]) => why);
  return found.length ? `${found.join(" และ")} ซึ่งกิจกรรมจริงไม่ทำแบบนี้` : null;
}

export function artFor(e: EventOut): ArtKey {
  return scamWarning(e) ? "scam" : (LOOK[e.event.category] ?? LOOK.other).art;
}

/**
 * The real picture to show, or null to show the drawn picture instead.
 * A suspicious event never shows its own picture: a nice photo would make a scam look trustworthy.
 */
export function photoFor(e: EventOut): string | null {
  const url = e.event.image_url;
  if (!url || scamWarning(e) || !/^https?:\/\//.test(url)) return null;
  // Our site is https, and browsers block http pictures on it ("mixed content").
  // Older events saved "http://..." (MFU's og:image does this), so ask for https.
  return url.replace(/^http:\/\//, "https://");
}

export function colorFor(e: EventOut): string {
  return scamWarning(e) ? "#FF8E78" : (LOOK[e.event.category] ?? LOOK.other).color;
}

export function categoryLabel(e: EventOut): string {
  return scamWarning(e) ? "น่าสงสัย" : CATEGORY_TH[e.event.category] ?? "กิจกรรม";
}

/** Days until the registration deadline, or null if the page didn't say. */
export function deadlineDays(e: EventOut): number | null {
  return e.event.registration_deadline ? daysUntil(e.event.registration_deadline) : null;
}

/** The chip on the right of a list row: scam first, then "อีก N วัน" when it's close. */
export function rowChip(e: EventOut): { text: string; tone: "warn" | "hot" | "plain" } {
  if (scamWarning(e)) return { text: "⚠ น่าสงสัย", tone: "warn" };
  const left = deadlineDays(e);
  if (left !== null && left >= 0 && left <= 7) return { text: left === 0 ? "ปิดวันนี้" : `อีก ${left} วัน`, tone: "hot" };
  if (e.eligibility.status === "unsure") return { text: "ต้องเช็ก", tone: "plain" };
  return { text: e.event.registration_deadline ? thaiDate(e.event.registration_deadline) : "ไม่ระบุวันปิด", tone: "plain" };
}

/** The grey line under the title: organizer and where. Missing values are left out, never guessed. */
export function subline(e: EventOut): string {
  const ev = e.event;
  return [ev.organizer, ev.is_online ? "ออนไลน์" : ev.location].filter(Boolean).join(" · ") || "ไม่ระบุผู้จัด";
}

/** The 3 small boxes on cards and the detail page. A value the page didn't give stays "ไม่ระบุ". */
export function facts(e: EventOut): { label: string; value: string }[] {
  const ev = e.event;
  const fee = ev.fee_amount === 0 ? "ฟรี" : ev.fee_amount ? `${ev.fee_amount} ${ev.fee_currency ?? ""}`.trim() : "ไม่ระบุ";
  return [
    { label: "ปิดรับ", value: ev.registration_deadline ? thaiDate(ev.registration_deadline) : "ไม่ระบุ" },
    { label: "วันงาน", value: ev.event_start ? thaiDate(ev.event_start) : "ไม่ระบุ" },
    ev.activity_hours ? { label: "ชั่วโมง", value: `${ev.activity_hours} ชม.` } : { label: "ค่าสมัคร", value: fee },
  ];
}

/** "ศ. 12 ธ.ค. · อาคาร E-Park" style line. */
export function whenWhere(e: EventOut): string {
  const ev = e.event;
  const parts = [ev.event_start ? thaiDate(ev.event_start) : "ไม่ระบุวันงาน", ev.is_online ? "ออนไลน์" : ev.location];
  return parts.filter(Boolean).join(" · ");
}

/** Scout's one-line reason. Uses the eligibility reasons from the backend (plain code, no LLM). */
export function scoutWhy(e: EventOut): string {
  const scam = scamWarning(e);
  if (scam) return `Scout ไม่แนะนำ: ${scam} อย่ากรอกข้อมูลนะ`;
  const reasons = e.eligibility.reasons.join(" · ");
  const left = deadlineDays(e);
  const rush = left !== null && left >= 0 && left <= 3 ? " รีบหน่อยนะ ใกล้ปิดรับแล้ว" : "";
  if (e.eligibility.status === "unsure") return `ข้อมูลยังไม่พอจะบอกว่าสมัครได้ไหม: ${reasons || "ประกาศไม่ได้บอกเงื่อนไข"} ลองถามผู้จัดก่อนนะ`;
  return `${reasons || "ตรงกับโปรไฟล์ของคุณ"}${rush}`;
}
