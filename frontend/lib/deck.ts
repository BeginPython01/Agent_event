// The rules of the home swipe deck, kept out of the page so a future redesign
// can swap the UI without touching what goes into the deck.
//
// - FILTERS: the category circles and which events each one shows
// - buildDeck: which events are still waiting to be swiped, in order
// - loadSkipped / saveSkipped: left swipes, kept in this browser only (localStorage)

import { deadlineDays } from "./eventView";
import type { EventOut } from "./types";

export interface DeckFilter {
  id: string;
  label: string;
  color: string; // the circle's picture (a CSS gradient)
  test: (e: EventOut) => boolean;
}

export const FILTERS: DeckFilter[] = [
  { id: "all", label: "ทั้งหมด", color: "radial-gradient(circle at 30% 30%,#ffe2c2,#ffc58a 50%,#b86a2a)", test: () => true },
  { id: "hours", label: "ได้ชั่วโมง", color: "radial-gradient(circle at 30% 30%,#e0dbff,#7b6cf6 55%,#2a2160)", test: (e) => !!e.event.activity_hours },
  { id: "soon", label: "ใกล้ปิดรับ", color: "radial-gradient(circle at 30% 30%,#ffe0a3,#ff5e62 55%,#3a1410)", test: (e) => { const d = deadlineDays(e); return d !== null && d >= 0 && d <= 7; } },
  { id: "free", label: "ฟรี", color: "radial-gradient(circle at 30% 30%,#c9ffe3,#2bb673 55%,#0b2a1a)", test: (e) => e.event.fee_amount === 0 },
  { id: "workshop", label: "Workshop", color: "radial-gradient(circle at 30% 30%,#bfe3ff,#2f80ed 55%,#0b1a3a)", test: (e) => e.event.category === "workshop" },
  { id: "hackathon", label: "Hackathon", color: "radial-gradient(circle at 30% 30%,#ffc2e2,#e84393 55%,#2a0f2a)", test: (e) => e.event.category === "hackathon" },
  { id: "competition", label: "แข่งขัน", color: "radial-gradient(circle at 30% 30%,#ffe0a3,#ff9a3c 55%,#3a1410)", test: (e) => e.event.category === "competition" },
];

export function findFilter(id: string): DeckFilter {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}

/**
 * Cards still waiting to be swiped. An event is left out when it is already on the
 * board (lane set), can't be joined, was skipped before, or was swiped this visit.
 * The backend already sorts by soonest deadline, so the most urgent card comes first.
 */
export function buildDeck(events: EventOut[], filter: DeckFilter, skipped: Set<number>, decided: Set<number>): EventOut[] {
  return events.filter((e) =>
    e.lane === null && e.eligibility.status !== "not_eligible" && !skipped.has(e.id) && !decided.has(e.id) && filter.test(e));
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
