"use client";
// Swipe mode: full screen, one card at a time (opened from the blue banner on Home).
// This component only DRAWS the deck. Which cards are in it and what a swipe saves are
// decided by the Home page + lib/deck.ts, so the rules stay in one place.

import { useRef } from "react";
import SwipeCard, { type SwipeHandle } from "./SwipeCard";
import { ScoutMascot } from "./art";
import { UndoIcon } from "./Icons";
import type { EventOut } from "@/lib/types";
import { tr } from "@/lib/lang";

export default function SwipeMode({ deck, total, liked, canUndo, onDecide, onUndo, onClose }: {
  deck: EventOut[]; // cards still left, most urgent first
  total: number; // how many cards there were when swipe mode opened (for the progress bar)
  liked: number;
  canUndo: boolean;
  onDecide: (item: EventOut, like: boolean, button: Element | null) => void;
  onUndo: () => void;
  onClose: () => void;
}) {
  const top = useRef<SwipeHandle>(null);
  const yes = useRef<HTMLButtonElement>(null);
  const done = Math.max(0, total - deck.length);
  const cards = deck.slice(0, 3); // only 3 are drawn: the top one + 2 peeking behind it

  return (
    <>
    {/* Big screens: dim the page behind, and show the deck as a phone-sized panel in the middle. */}
    <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-30 hidden bg-black/60 backdrop-blur-sm lg:block" />
    <section aria-label={tr("โหมดปัดการ์ด", "Swipe mode")} className="anim-screen fixed inset-0 z-30 mx-auto flex max-w-md flex-col bg-bg lg:inset-y-6 lg:rounded-[28px] lg:border lg:border-line lg:shadow-2xl">
      <div className="flex items-center justify-between px-[18px] pb-2.5 pt-5">
        <button type="button" onClick={onClose} aria-label={tr("ปิดโหมดปัด", "Close swipe mode")} className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
          <svg viewBox="0 0 16 16" width="18" height="18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
        <strong aria-live="polite">{Math.min(done + 1, total)} / {total}</strong>
        <button type="button" onClick={onUndo} disabled={!canUndo} aria-label={tr("ย้อนการปัดล่าสุด", "Undo the last swipe")}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-card disabled:opacity-30">
          <UndoIcon size={18} />
        </button>
      </div>
      <div className="mx-[18px] h-1 overflow-hidden rounded-full bg-card">
        <i className="block h-full bg-accent transition-[width] duration-[400ms]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>

      <div className="relative mx-[18px] mt-4 flex-1">
        {/* Back cards first, so the top card is drawn last (on top). Each step back = lower + smaller. */}
        {[...cards].reverse().map((item, k, arr) => {
          const depth = arr.length - 1 - k;
          if (depth === 0) {
            return <SwipeCard key={item.id} ref={top} item={item} onDecide={(like) => onDecide(item, like, like ? yes.current : null)} />;
          }
          return (
            <div key={item.id} aria-hidden="true"
              className="absolute inset-0 rounded-[26px] bg-card shadow-[0_18px_40px_rgb(0_0_0/35%)] transition-transform duration-300"
              style={{ transform: `translateY(${depth * 14}px) scale(${1 - depth * 0.05})`, opacity: depth > 1 ? 0.6 : 1 }} />
          );
        })}

        {deck.length === 0 && (
          <div className="anim-pop absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-6 text-center">
            <ScoutMascot face="grin" className="waving h-[156px] w-[140px]" />
            <h2 className="text-[26px] font-semibold">{tr("ครบแล้ว!", "All done!")}</h2>
            <p className="text-muted">{liked > 0 ? tr(`เก็บไว้ ${liked} อัน ดูได้ที่ tab Saved`, `You saved ${liked}. Find them in the Saved tab.`) : tr("ไม่มีการ์ดใหม่แล้ว", "No new cards left")}</p>
            <button type="button" onClick={onClose} className="mt-2 h-[50px] rounded-[14px] bg-primary px-5 font-semibold text-white active:scale-[0.96]">
              {tr("กลับหน้า Home", "Back to Home")}
            </button>
          </div>
        )}
      </div>

      <div className={`flex justify-center gap-[34px] pb-[22px] pt-[18px] ${deck.length === 0 ? "invisible" : ""}`}>
        <button type="button" onClick={() => top.current?.fly(false)} aria-label={deck[0] ? `${tr("ข้าม", "Skip")} ${deck[0].event.name}` : tr("ข้าม", "Skip")}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-card transition-transform active:scale-[0.88]">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="var(--coral)" strokeWidth="2.8" strokeLinecap="round" /></svg>
        </button>
        <button ref={yes} type="button" onClick={() => top.current?.fly(true)} aria-label={deck[0] ? `${tr("สนใจ", "Interested in")} ${deck[0].event.name}` : tr("สนใจ", "Interested")}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-primary transition-transform active:scale-[0.88]">
          <svg viewBox="0 0 26 24" width="26" height="26" aria-hidden="true"><path d="M13 21C4 15 2 10 3.5 6.5 5 3 10 2.5 13 6.5 16 2.5 21 3 22.5 6.5 24 10 22 15 13 21Z" fill="#fff" /></svg>
        </button>
      </div>
    </section>
    </>
  );
}
