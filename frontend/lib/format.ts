// Small helpers to show dates and labels in Thai.

import type { Lane } from "./types";

const TH_DATE = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short" });
const TH_TIME = new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" });

/** "2026-12-10" -> "10 ธ.ค." (parsed as a local date, so no timezone shift) */
export function thaiDate(iso: string | null): string {
  if (!iso) return "ไม่ระบุ";
  const [y, m, d] = iso.split("-").map(Number);
  return TH_DATE.format(new Date(y, m - 1, d));
}

export function thaiTime(isoDateTime: string): string {
  return TH_TIME.format(new Date(isoDateTime));
}

/** Whole days from today to an ISO date (negative = past). */
export function daysUntil(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000);
}

export const LANES: { id: Lane; label: string }[] = [
  { id: "interested", label: "สนใจ" },
  { id: "drafting", label: "กำลังร่าง" },
  { id: "applied", label: "สมัครแล้ว" },
  { id: "awaiting_result", label: "รอประกาศผล" },
  { id: "done", label: "จบแล้ว" },
];

export const CATEGORY_TH: Record<string, string> = {
  hackathon: "Hackathon", workshop: "Workshop", camp: "ค่าย",
  competition: "แข่งขัน", talk: "Talk", other: "อื่น ๆ",
};

export const ACTION_TH: Record<string, string> = {
  calendar_add_draft: "ใส่นัดร่าง", calendar_move: "ย้ายนัด", reminder_set: "ตั้งเตือน",
  calendar_confirm: "ยืนยันนัด", ask_user: "ถามคุณ", decision: "คุณตัดสินใจ", undo: "ย้อนกลับ",
  read_source: "อ่านเว็บ", extract: "แกะข้อมูล", skip_unchanged: "ข้าม (ไม่เปลี่ยน)",
  filter_out: "ตัดออก", dedupe: "ตัดซ้ำ", route_to_extract: "เจอกิจกรรมในอีเมล", error: "ผิดพลาด",
  line_briefing: "ส่งสรุปทาง LINE", line_linked: "เชื่อม LINE", line_unlinked: "เลิกเชื่อม LINE",
};
