"use client";
// Home (UI v3): swipe through events Scout found for you.
// Top to bottom: Scout's one-line report (tap -> /scout) -> category circles -> the card deck
// -> ✕ / Scout's reason / ♥ -> quick questions for Scout.
//
// Where each swipe goes:
// - right (♥) = "interested": saved on the server (PUT /me/applications), shows up in สมัครไว้
// - left (✕)  = skip: kept in this browser only (localStorage), nothing sent to the server
// Undo takes back the last swipe of this visit, including the server save.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import SwipeCard, { type SwipeHandle } from "@/components/SwipeCard";
import { ScoutOrb } from "@/components/Brand";
import { HeartIcon, SparklesIcon, UndoIcon, XIcon } from "@/components/Icons";
import { Empty, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { artFor, deadlineDays, scoutWhy } from "@/lib/eventView";
import type { EventOut } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

const SKIPPED_KEY = "scout-skipped";

/** The category circles. `test` decides which events each one shows. */
const FILTERS: { id: string; label: string; color: string; test: (e: EventOut) => boolean }[] = [
  { id: "all", label: "ทั้งหมด", color: "radial-gradient(circle at 30% 30%,#ffe2c2,#ffc58a 50%,#b86a2a)", test: () => true },
  { id: "hours", label: "ได้ชั่วโมง", color: "radial-gradient(circle at 30% 30%,#e0dbff,#7b6cf6 55%,#2a2160)", test: (e) => !!e.event.activity_hours },
  { id: "soon", label: "ใกล้ปิดรับ", color: "radial-gradient(circle at 30% 30%,#ffe0a3,#ff5e62 55%,#3a1410)", test: (e) => { const d = deadlineDays(e); return d !== null && d >= 0 && d <= 7; } },
  { id: "free", label: "ฟรี", color: "radial-gradient(circle at 30% 30%,#c9ffe3,#2bb673 55%,#0b2a1a)", test: (e) => e.event.fee_amount === 0 },
  { id: "workshop", label: "Workshop", color: "radial-gradient(circle at 30% 30%,#bfe3ff,#2f80ed 55%,#0b1a3a)", test: (e) => e.event.category === "workshop" },
  { id: "hackathon", label: "Hackathon", color: "radial-gradient(circle at 30% 30%,#ffc2e2,#e84393 55%,#2a0f2a)", test: (e) => e.event.category === "hackathon" },
  { id: "competition", label: "แข่งขัน", color: "radial-gradient(circle at 30% 30%,#ffe0a3,#ff9a3c 55%,#3a1410)", test: (e) => e.event.category === "competition" },
];

function loadSkipped(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SKIPPED_KEY) ?? "[]") as number[]);
  } catch {
    return new Set();
  }
}
function saveSkipped(ids: Set<number>) {
  try {
    localStorage.setItem(SKIPPED_KEY, JSON.stringify([...ids]));
  } catch {
    /* storage blocked: skips last for this visit only */
  }
}

export default function Home() {
  const { data, error, needsLogin } = useLoad(() => Promise.all([api.events(), api.report(), api.decisions()]));
  const [filter, setFilter] = useState("all");
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const [history, setHistory] = useState<{ id: number; like: boolean }[]>([]); // this visit's swipes, for undo
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const top = useRef<SwipeHandle>(null);

  useEffect(() => setSkipped(loadSkipped()), []); // localStorage exists only in the browser

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;
  const [events, report, decisions] = data;

  const decided = new Set(history.map((h) => h.id));
  const liked = new Set(history.filter((h) => h.like).map((h) => h.id));
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  // Already on the board, can't join, skipped or swiped this visit = not in the deck.
  // The backend already sorts by soonest deadline, so the most urgent card comes first.
  const deck = events.filter((e) =>
    e.lane === null && e.eligibility.status !== "not_eligible" && !skipped.has(e.id) && !decided.has(e.id) && active.test(e));
  const [card, next] = deck;

  const decide = async (item: EventOut, like: boolean) => {
    setHistory((h) => [...h, { id: item.id, like }]);
    setActionError(null);
    if (!like) {
      const s = new Set(skipped).add(item.id);
      setSkipped(s);
      saveSkipped(s);
      return;
    }
    try {
      await api.setLane(item.id, "interested");
    } catch (e) {
      setHistory((h) => h.filter((x) => x.id !== item.id)); // put the card back
      setActionError(e instanceof Error ? e.message : String(e));
    }
  };

  const undo = async () => {
    const last = history[history.length - 1];
    if (!last || busy) return;
    setBusy(true);
    setActionError(null);
    try {
      if (last.like) await api.removeFromBoard(last.id);
      else {
        const s = new Set(skipped);
        s.delete(last.id);
        setSkipped(s);
        saveSkipped(s);
      }
      setHistory((h) => h.slice(0, -1));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const resetSkipped = () => {
    setSkipped(new Set());
    saveSkipped(new Set());
    setHistory((h) => h.filter((x) => x.like));
  };

  const ask = (q: string) => `/scout?ask=${encodeURIComponent(q)}`;
  const roundButton = "flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform duration-300 active:scale-[0.98] disabled:opacity-40";

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      {/* Scout's report in one line: the agent-first page is one tap away */}
      <Link href="/scout" className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3 py-2.5 transition-colors duration-300 hover:bg-inner">
        <ScoutOrb size={30} />
        <span className="min-w-0 flex-1 truncate text-sm text-[#d8d2ca]">
          Scout อ่าน {report.pages_read} หน้า · {report.emails_read} อีเมล
          {decisions.length > 0 && <strong className="font-semibold text-ochre"> · รอคุณ {decisions.length} เรื่อง</strong>}
        </span>
        <span aria-hidden="true" className="text-primary">→</span>
      </Link>

      {/* Category circles */}
      <div role="group" aria-label="หมวดกิจกรรม" className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTERS.map((f) => {
          const on = f.id === filter;
          return (
            <button key={f.id} type="button" aria-pressed={on} onClick={() => setFilter(f.id)}
              className={`flex w-[60px] shrink-0 flex-col items-center gap-1 text-xs ${on ? "text-white" : "text-muted"}`}>
              <span className={`block h-14 w-14 rounded-full border-2 p-[3px] ${on ? "border-[#f5d06a]" : "border-[#e79a7a]/70"}`}>
                <span className="block h-full w-full rounded-full" style={{ background: f.color }} />
              </span>
              {f.label}
            </button>
          );
        })}
      </div>

      {actionError && <ErrorBox message={actionError} />}

      {/* The deck: the next card peeks out behind the top one. The heading is for screen
          readers only: the cards already say what this is, and phone height is precious. */}
      <h1 className="sr-only">ปัดหากิจกรรม เหลือ {deck.length} ใบ</h1>
      <section aria-label="การ์ดกิจกรรม" className="relative h-[46dvh] max-h-[420px] min-h-[300px]">
        {next && (
          <div aria-hidden="true" className="absolute inset-x-4 inset-y-0 translate-y-3 rotate-[4deg] rounded-[36px] opacity-45" style={{ background: artFor(next).bg }} />
        )}
        {card && <SwipeCard key={card.id} ref={top} item={card} onDecide={(like) => decide(card, like)} />}
        {/* Undo sits on the picture's top-right corner, above the card (z-10) */}
        <button type="button" onClick={undo} disabled={history.length === 0 || busy} aria-label="ย้อนการปัดล่าสุด" title="ย้อนการปัดล่าสุด"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white disabled:hidden">
          <UndoIcon />
        </button>

        {!card && events.length > 0 && (
          <div className="anim-card-in absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[36px] border border-line bg-card p-7 text-center">
            <p className="text-sm font-semibold tracking-[0.12em] text-primary">— ดูครบแล้ว</p>
            <p className="text-2xl font-bold">
              {liked.size > 0 ? `วันนี้คุณสนใจ ${liked.size} กิจกรรม` : filter === "all" ? "ไม่มีการ์ดเหลือแล้ว" : "หมวดนี้ไม่มีการ์ดเหลือ"}
            </p>
            <Link href="/applied" className="flex min-h-[48px] items-center rounded-2xl bg-primary px-6 font-semibold text-primary-ink">ดูที่สมัครไว้</Link>
            {skipped.size > 0 && (
              <button type="button" onClick={resetSkipped} className="min-h-[44px] rounded-2xl border border-line bg-inner px-5 text-sm">
                ดูใบที่ข้ามไปอีกครั้ง ({skipped.size})
              </button>
            )}
          </div>
        )}
        {events.length === 0 && (
          <div className="absolute inset-0 flex items-center">
            <Empty>Scout ยังไม่เจอกิจกรรม ลองเพิ่มเว็บที่ติดตามใน<Link href="/settings" className="font-semibold text-link"> ตั้งค่า</Link></Empty>
          </div>
        )}
      </section>

      {/* ✕ · Scout's reason · ♥ (buttons for people who can't or don't want to drag) */}
      {card && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => top.current?.fly(false)} aria-label={`ข้าม ${card.event.name}`}
            className={`${roundButton} border-2 border-coral text-coral`}>
            <XIcon />
          </button>
          <p className="flex min-w-0 flex-1 items-start gap-2 text-sm leading-relaxed text-[#d8d2ca]">
            <ScoutOrb size={26} />
            <span className="line-clamp-3">{scoutWhy(card)}</span>
          </p>
          <button type="button" onClick={() => top.current?.fly(true)} aria-label={`สนใจ ${card.event.name}`}
            className={`${roundButton} bg-teal text-black`}>
            <HeartIcon filled />
          </button>
        </div>
      )}

      {/* Quick questions: open Scout's chat with the question already asked */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {card && (
          <Link href={ask(`ทำไมแนะนำ "${card.event.name}"`)}
            className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border border-line bg-card px-4 text-sm">
            <span className="text-primary"><SparklesIcon size={16} /></span>ทำไมแนะนำใบนี้?
          </Link>
        )}
        <Link href={ask("อะไรใกล้ปิดรับบ้าง")} className="flex min-h-[44px] shrink-0 items-center rounded-2xl border border-line bg-card px-4 text-sm">ใกล้ปิดรับ</Link>
        <Link href={ask("มีกิจกรรมที่ได้ชั่วโมงบ้างไหม")} className="flex min-h-[44px] shrink-0 items-center rounded-2xl border border-line bg-card px-4 text-sm">ได้ชั่วโมงกิจกรรม</Link>
      </div>
    </div>
  );
}
