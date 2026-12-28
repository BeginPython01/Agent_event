// How an event LOOKS ("Clean" design): its picture and color, the small chip on the right of
// a list row, the facts row, the scam check and Scout's one-line reason.
// Shared by the home list, the swipe cards, the detail page and the calendar, so every
// screen always says the same thing. No React here: a redesign can reuse all of it.

import type { ArtKey } from "@/components/art/svg";
import { categoryName, daysUntil, shortDate } from "./format";
import type { EventOut } from "./types";
import { tr } from "./lang";

/** Category colors: blue, coral, mint, pink, violet. The values are in app/globals.css. */
const LOOK: Record<string, { art: ArtKey; color: string }> = {
  hackathon: { art: "hack", color: "var(--accent)" },
  workshop: { art: "work", color: "var(--coral)" },
  camp: { art: "camp", color: "var(--teal)" },
  competition: { art: "data", color: "var(--pink)" },
  talk: { art: "talk", color: "var(--violet)" },
  other: { art: "hack", color: "var(--accent)" },
};

/**
 * Scam check in plain code (no LLM), on what the page said about the event.
 * Real events never ask for a password, an ID card number, or money sent to a personal
 * account, so any of these words makes Scout warn instead of recommend.
 * Returns the reason, or null when nothing looks wrong.
 */
const SCAM_SIGNS: [RegExp, th: string, en: string][] = [
  [/รหัสผ่าน|password/i, "ขอรหัสผ่าน", "It asks for a password"],
  [/เลขบัตร|บัตรประชาชน|card number|เลขบัญชี/i, "ขอเลขบัตรหรือเลขบัญชี", "It asks for a card or account number"],
  [/บัญชีส่วนตัว|โอน(เงิน|ค่า)?.{0,20}ก่อน|personal account/i, "ให้โอนเงินเข้าบัญชีส่วนตัวก่อน", "It asks you to send money to a personal account first"],
];

export function scamWarning(e: EventOut): string | null {
  const ev = e.event;
  const text = [ev.name, ev.organizer, ev.location, ev.register_url].filter(Boolean).join(" ");
  const found = SCAM_SIGNS.filter(([re]) => re.test(text)).map(([, th, en]) => tr(th, en));
  if (!found.length) return null;
  return tr(`${found.join(" และ")} ซึ่งกิจกรรมจริงไม่ทำแบบนี้`, `${found.join(". ")}. Real events never do this.`);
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
  return scamWarning(e) ? "var(--brick)" : (LOOK[e.event.category] ?? LOOK.other).color;
}

export function categoryLabel(e: EventOut): string {
  return scamWarning(e) ? tr("น่าสงสัย", "Suspicious") : categoryName(e.event.category);
}

/** "อีก 3 วัน" / "3 days left" */
export function daysLeftText(n: number): string {
  return tr(`อีก ${n} วัน`, `${n} day${n === 1 ? "" : "s"} left`);
}

/** Days until the registration deadline, or null if the page didn't say. */
export function deadlineDays(e: EventOut): number | null {
  return e.event.registration_deadline ? daysUntil(e.event.registration_deadline) : null;
}

/** The chip on the right of a list row: scam first, then "อีก N วัน" when it's close. */
export function rowChip(e: EventOut): { text: string; tone: "warn" | "hot" | "plain" } {
  if (scamWarning(e)) return { text: tr("⚠ น่าสงสัย", "⚠ Suspicious"), tone: "warn" };
  const left = deadlineDays(e);
  if (left !== null && left >= 0 && left <= 7) return { text: left === 0 ? tr("ปิดวันนี้", "Closes today") : daysLeftText(left), tone: "hot" };
  if (e.eligibility.status === "unsure") return { text: tr("ต้องเช็ก", "To check"), tone: "plain" };
  return { text: e.event.registration_deadline ? shortDate(e.event.registration_deadline) : tr("ไม่ระบุวันปิด", "No deadline given"), tone: "plain" };
}

/** The grey line under the title: organizer and where. Missing values are left out, never guessed. */
export function subline(e: EventOut): string {
  const ev = e.event;
  return [ev.organizer, ev.is_online ? tr("ออนไลน์", "Online") : ev.location].filter(Boolean).join(" · ") || tr("ไม่ระบุผู้จัด", "Organizer not given");
}

/** The 3 small boxes on cards and the detail page. A value the page didn't give stays tr("ไม่ระบุ", "Not given"). */
export function facts(e: EventOut): { label: string; value: string }[] {
  const ev = e.event;
  const fee = ev.fee_amount === 0 ? tr("ฟรี", "Free") : ev.fee_amount ? `${ev.fee_amount} ${ev.fee_currency ?? ""}`.trim() : tr("ไม่ระบุ", "Not given");
  return [
    { label: tr("ปิดรับ", "Closes"), value: ev.registration_deadline ? shortDate(ev.registration_deadline) : tr("ไม่ระบุ", "Not given") },
    { label: tr("วันงาน", "Event date"), value: ev.event_start ? shortDate(ev.event_start) : tr("ไม่ระบุ", "Not given") },
    ev.activity_hours ? { label: tr("ชั่วโมง", "Hours"), value: tr(`${ev.activity_hours} ชม.`, `${ev.activity_hours} h`) } : { label: tr("ค่าสมัคร", "Fee"), value: fee },
  ];
}

/** "ศ. 12 ธ.ค. · อาคาร E-Park" style line. */
export function whenWhere(e: EventOut): string {
  const ev = e.event;
  const parts = [ev.event_start ? shortDate(ev.event_start) : tr("ไม่ระบุวันงาน", "Date not given"), ev.is_online ? tr("ออนไลน์", "Online") : ev.location];
  return parts.filter(Boolean).join(" · ");
}

/** Scout's one-line reason. Uses the eligibility reasons from the backend (plain code, no LLM). */
export function scoutWhy(e: EventOut): string {
  const scam = scamWarning(e);
  if (scam) return tr(`Scout ไม่แนะนำ: ${scam} อย่ากรอกข้อมูลนะ`, `Not recommended. ${scam} Don't fill anything in.`);
  const reasons = e.eligibility.reasons.join(" · ");
  const left = deadlineDays(e);
  const rush = left !== null && left >= 0 && left <= 3 ? tr(" รีบหน่อยนะ ใกล้ปิดรับแล้ว", ". Hurry, it closes soon!") : "";
  if (e.eligibility.status === "unsure") {
    return tr(`ข้อมูลยังไม่พอจะบอกว่าสมัครได้ไหม: ${reasons || "ประกาศไม่ได้บอกเงื่อนไข"} ลองถามผู้จัดก่อนนะ`,
      `Not sure you can join: ${reasons || "the page doesn't say who can apply"}. Ask the organizer first.`);
  }
  return `${reasons || tr("ตรงกับโปรไฟล์ของคุณ", "It matches your profile")}${rush}`;
}
