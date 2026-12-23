// Calendar helpers with no looks: the month grid, and the "add to Google Calendar" link.
//
// Why a link and not the Google Calendar API: human in the loop. The link opens Google
// Calendar with the event filled in, and YOU press Save there. Scout never adds anything
// to your calendar by itself, and the website needs no extra Google permission for this.

import type { CalendarItem, ScoutEvent } from "./types";
import { locale, tr } from "./lang";

/** "YYYY-MM-DD" for a local date (toISOString would shift to UTC and can change the day). */
export function isoDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export const weekdays = () => tr(["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"], ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);

/**
 * The cells of one month, Sunday first. `null` = an empty cell before day 1,
 * so the 1st lands under the right weekday.
 */
export function monthCells(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1).getDay(); // 0 = Sunday
  const days = new Date(year, month + 1, 0).getDate(); // day 0 of next month = last day of this one
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(isoDay(new Date(year, month, d)));
  return cells;
}

export function monthTitle(year: number, month: number): string {
  return new Intl.DateTimeFormat(locale(), { month: "long", year: "numeric" }).format(new Date(year, month, 1));
}

export function itemsOn(items: CalendarItem[], iso: string): CalendarItem[] {
  return items.filter((i) => i.date === iso);
}

const compact = (iso: string) => iso.replaceAll("-", "");
function nextDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDay(new Date(y, m - 1, d + 1));
}

/**
 * A Google Calendar "new event" link, filled in but NOT saved.
 * All-day events (the pages rarely give a time). Google wants the end date as the day AFTER.
 */
export function googleCalendarUrl(item: CalendarItem, ev?: ScoutEvent): string {
  const start = item.date;
  const end = item.kind === "event" && ev?.event_end ? ev.event_end : start;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: item.kind === "deadline" ? tr(`ปิดรับสมัคร: ${item.name}`, `Deadline: ${item.name}`) : item.name,
    dates: `${compact(start)}/${compact(nextDay(end))}`,
    details: [tr("เพิ่มจาก Scout", "Added from Scout"), ev?.register_url ? tr(`สมัคร: ${ev.register_url}`, `Apply: ${ev.register_url}`) : null].filter(Boolean).join("\n"),
  });
  if (ev?.location) params.set("location", ev.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
