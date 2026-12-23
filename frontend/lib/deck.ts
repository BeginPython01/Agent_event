// The rules of the home screen, kept out of the page so a future redesign can swap the UI
// without touching what each tab or the swipe deck shows.
//
// - listTabs + listRows: the 3 tabs above the event list (open / new / closing soon) and search
// - buildDeck: which events are still waiting to be swiped, in order
// - loadSkipped / saveSkipped: left swipes, kept in this browser only (localStorage)

import { categoryName } from "./format";
import { deadlineDays, scamWarning } from "./eventView";
import type { EventOut, WatchedUrl } from "./types";
import { tr } from "./lang";

/**
 * Cards still waiting to be swiped (= "new for you"). An event is left out when it is already
 * saved (lane set), can't be joined, was skipped before, or was swiped this visit.
 * The backend already sorts by soonest deadline, so the most urgent card comes first.
 * Suspicious events go last: they stay in the deck (with Scout's warning) but never lead it.
 */
export function buildDeck(events: EventOut[], skipped: Set<number>, decided: Set<number>): EventOut[] {
  const left = events.filter((e) =>
    e.lane === null && e.eligibility.status !== "not_eligible" && !skipped.has(e.id) && !decided.has(e.id));
  return [...left.filter((e) => !scamWarning(e)), ...left.filter((e) => scamWarning(e))];
}

/** Registration still open (or the page didn't say when it closes). */
function isOpen(e: EventOut): boolean {
  const left = deadlineDays(e);
  return e.eligibility.status !== "not_eligible" && (left === null || left >= 0);
}

export type TabId = "open" | "new" | "soon";

export const listTabs = (): { id: TabId; label: string }[] => [
  { id: "open", label: tr("เปิดรับอยู่", "Open") },
  { id: "new", label: tr("เข้ามาใหม่", "New") },
  { id: "soon", label: tr("ใกล้ปิด", "Closing soon") },
];

/**
 * The rows under the tabs.
 * - open: everything still open; suspicious events go to the bottom (still shown, with a warning)
 * - new:  not saved and not skipped yet (the same events as the swipe deck)
 * - soon: closes in 7 days or less
 * Search matches the name, organizer or category, in Thai or English.
 */
export function listRows(events: EventOut[], tab: TabId, query: string, skipped: Set<number>): EventOut[] {
  const q = query.trim().toLowerCase();
  let rows = events.filter(isOpen).filter((e) =>
    !q || [e.event.name, e.event.organizer, e.event.category, categoryName(e.event.category)].join(" ").toLowerCase().includes(q));
  if (tab === "new") rows = buildDeck(rows, skipped, new Set());
  if (tab === "soon") rows = rows.filter((e) => { const d = deadlineDays(e); return d !== null && d <= 7; });
  return [...rows.filter((e) => !scamWarning(e)), ...rows.filter((e) => scamWarning(e))];
}

/** Right swipe on a suspicious card: Scout refuses to save it (and says why). */
export function canSave(e: EventOut): boolean {
  return scamWarning(e) === null;
}

const SKIPPED_KEY = "scout-skipped";

export function loadSkipped(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SKIPPED_KEY) ?? "[]") as number[]);
  } catch {
    return new Set();
  }
}

export function saveSkipped(ids: Set<number>) {
  try {
    localStorage.setItem(SKIPPED_KEY, JSON.stringify([...ids]));
  } catch {
    /* storage blocked: skips last for this visit only */
  }
}

/**
 * The "เว็บที่ติดตาม" row: one tile per watched website, with how many open events came
 * from it. Events from email (source_ref "email:...") get a Gmail tile.
 */
export function siteTiles(watched: WatchedUrl[], events: EventOut[]): { key: string; name: string; count: number }[] {
  const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
  // devpost.com hosts each event on its own subdomain (burhacks.devpost.com), so those count too.
  const isFrom = (e: EventOut, site: string) => {
    const ref = e.event.source_ref;
    return !!ref?.startsWith("http") && (host(ref) === site || host(ref).endsWith(`.${site}`));
  };
  const open = events.filter(isOpen);
  const tiles = watched.map((w) => {
    const h = host(w.url);
    return { key: `w${w.id}`, name: h, count: open.filter((e) => isFrom(e, h)).length };
  });
  const fromEmail = open.filter((e) => e.event.source_ref?.startsWith("email:")).length;
  return fromEmail ? [...tiles, { key: "gmail", name: "Gmail", count: fromEmail }] : tiles;
}
