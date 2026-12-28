// Small helpers to show dates and labels (Thai in the app, English in the demo: lib/lang.ts).

import type { Lane } from "./types";
import { locale, tr } from "./lang";

/** "2026-12-10" -> "10 ธ.ค." or "10 Dec" (parsed as a local date, so no timezone shift) */
export function shortDate(iso: string | null): string {
  if (!iso) return tr("ไม่ระบุ", "Not given");
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }).format(new Date(y, m - 1, d));
}

export function shortTime(isoDateTime: string): string {
  return new Intl.DateTimeFormat(locale(), { hour: "2-digit", minute: "2-digit" }).format(new Date(isoDateTime));
}

/** Whole days from today to an ISO date (negative = past). */
export function daysUntil(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000);
}

/** The steps of an application, in order. */
export const lanes = (): { id: Lane; label: string }[] => [
  { id: "interested", label: tr("สนใจ", "Interested") },
  { id: "drafting", label: tr("กำลังร่าง", "Drafting") },
  { id: "applied", label: tr("สมัครแล้ว", "Applied") },
  { id: "awaiting_result", label: tr("รอประกาศผล", "Waiting for results") },
  { id: "done", label: tr("จบแล้ว", "Done") },
];

const CATEGORY: Record<string, [th: string, en: string]> = {
  hackathon: ["Hackathon", "Hackathon"], workshop: ["Workshop", "Workshop"], camp: ["ค่าย", "Camp"],
  competition: ["แข่งขัน", "Competition"], talk: ["Talk", "Talk"], other: ["อื่น ๆ", "Other"],
};

export function categoryName(category: string): string {
  const name = CATEGORY[category];
  return name ? tr(...name) : tr("กิจกรรม", "Event");
}

const ACTION: Record<string, [th: string, en: string]> = {
  calendar_add_draft: ["ใส่นัดร่าง", "Draft added"], calendar_move: ["ย้ายนัด", "Date moved"],
  reminder_set: ["ตั้งเตือน", "Reminder set"], calendar_confirm: ["ยืนยันนัด", "Date confirmed"],
  ask_user: ["ถามคุณ", "Asked you"], ask_move: ["ถามก่อนย้ายนัด", "Asked before moving"], decision: ["คุณตัดสินใจ", "You decided"], undo: ["ย้อนกลับ", "Undone"],
  read_source: ["อ่านเว็บ", "Read a site"], extract: ["แกะข้อมูล", "Extracted"],
  skip_unchanged: ["ข้าม (ไม่เปลี่ยน)", "Skipped (no change)"], filter_out: ["ตัดออก", "Filtered out"],
  dedupe: ["ตัดซ้ำ", "Duplicate removed"], route_to_extract: ["เจอกิจกรรมในอีเมล", "Event found in email"],
  error: ["ผิดพลาด", "Error"], line_briefing: ["ส่งสรุปทาง LINE", "Summary sent on LINE"],
  line_linked: ["เชื่อม LINE", "LINE linked"], line_unlinked: ["เลิกเชื่อม LINE", "LINE unlinked"],
};

/** The name of one line in Scout's timeline. */
export function actionName(kind: string): string {
  const name = ACTION[kind];
  return name ? tr(...name) : kind;
}
