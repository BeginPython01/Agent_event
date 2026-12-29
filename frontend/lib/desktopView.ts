// The rules of the DESKTOP home screen (big screens), kept out of the page like lib/deck.ts.
// - desktopGroups: the event list split into "closing soon / still open / not recommended"
// - openOverTime: how many events you can still apply to on each of the next N days (the chart)
// - summaryCounts: the numbers in the "สรุป" card
// - timeLeftPct: how full the "time left" bar under each row is

import { categoryName } from "./format";
import { deadlineDays, scamWarning } from "./eventView";
import type { EventOut } from "./types";

const DAY_MS = 86_400_000;

/** Registration still open (or the page didn't say when it closes), and you can join. */
function isOpen(e: EventOut): boolean {
  const left = deadlineDays(e);
  return e.eligibility.status !== "not_eligible" && (left === null || left >= 0);
}

function matches(e: EventOut, q: string): boolean {
  return !q || [e.event.name, e.event.organizer, e.event.category, categoryName(e.event.category)]
    .join(" ").toLowerCase().includes(q);
}

export interface DesktopGroups { soon: EventOut[]; open: EventOut[]; flagged: EventOut[] }

/**
 * Same "open" rule as the phone list. Suspicious events get their own group at the bottom,
 * so they are still visible (with Scout's warning) but never mixed with the real ones.
 * Within a group: soonest deadline first, "no deadline" last.
 */
export function desktopGroups(events: EventOut[], query: string, onlySaved = false): DesktopGroups {
  const q = query.trim().toLowerCase();
  const rows = events.filter(isOpen).filter((e) => matches(e, q)).filter((e) => !onlySaved || e.lane !== null);
  const byDeadline = (a: EventOut, b: EventOut) => (deadlineDays(a) ?? 9999) - (deadlineDays(b) ?? 9999);
  const real = rows.filter((e) => !scamWarning(e)).sort(byDeadline);
  return {
    soon: real.filter((e) => { const d = deadlineDays(e); return d !== null && d <= 7; }),
    open: real.filter((e) => { const d = deadlineDays(e); return d === null || d > 7; }),
    flagged: rows.filter((e) => scamWarning(e)),
  };
}

/**
 * The chart: for each of the next `days` days, how many open events still accept
 * applications on that day. Events with no deadline count as open every day.
 * It only goes down, so it shows "how fast your chances close".
 */
export function openOverTime(events: EventOut[], days: number, today = new Date()): { date: Date; count: number }[] {
  const open = events.filter((e) => isOpen(e) && !scamWarning(e));
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(start.getTime() + i * DAY_MS);
    const count = open.filter((e) => { const d = deadlineDays(e); return d === null || d >= i; }).length;
    return { date, count };
  });
}

export function summaryCounts(events: EventOut[]) {
  const open = events.filter(isOpen);
  return {
    total: open.length,
    eligible: open.filter((e) => e.eligibility.status === "eligible" && !scamWarning(e)).length,
    unsure: open.filter((e) => e.eligibility.status === "unsure" && !scamWarning(e)).length,
    saved: events.filter((e) => e.lane !== null).length,
    flagged: open.filter((e) => scamWarning(e)).length,
    soon: open.filter((e) => { const d = deadlineDays(e); return !scamWarning(e) && d !== null && d <= 7; }).length,
  };
}

/** Bar under each row: fuller = closer to the deadline. A month or more away = almost empty. */
export function timeLeftPct(e: EventOut): number {
  const d = deadlineDays(e);
  if (d === null) return 4;
  return Math.max(6, Math.min(100, 100 - d * 3));
}

/** Scout reads websites at 07:30 and 20:30 (see .github/workflows/scout-runs.yml, Thai time). */
const RUNS = [7.5, 20.5];

/** Next run time as "20:30", and how far we are from the last run to the next one (0-100). */
export function nextRun(now = new Date()): { label: string; pct: number } {
  const h = now.getHours() + now.getMinutes() / 60;
  const next = RUNS.find((r) => r > h) ?? RUNS[0] + 24;
  const prev = [...RUNS].reverse().find((r) => r <= h) ?? RUNS[RUNS.length - 1] - 24;
  const hh = Math.floor(next % 24), mm = Math.round((next % 1) * 60);
  return { label: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`, pct: Math.round(((h - prev) / (next - prev)) * 100) };
}
