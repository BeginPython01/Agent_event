"use client";
// One event as a big picture card you can drag left (skip) or right (interested).
//
// How the drag works, in plain steps:
// 1. pointer down  -> remember where the finger started
// 2. pointer move  -> dx = how far it moved sideways; the card follows and tilts by dx.
//                     Once it really moves (> 5 px) we call setPointerCapture, so the events
//                     keep coming to this card even if the finger leaves it.
//                     (Capturing only when dragging keeps taps on "ดูเพิ่ม" working with a mouse.)
// 3. pointer up    -> past THRESHOLD? fly off and tell the parent. Not far enough? spring back.
// Pointer events cover mouse, touch and pen with one set of handlers.

import Link from "next/link";
import { useImperativeHandle, useRef, useState } from "react";
import { ScoutLogo } from "./art";
import { EventPicture } from "./art/EventPicture";
import { categoryLabel, facts, scamWarning, subline } from "@/lib/eventView";
import type { EventOut } from "@/lib/types";
import { tr } from "@/lib/lang";

const THRESHOLD = 100; // px of sideways drag that counts as a decision
const FLY = 520; // px the card travels when it leaves the screen
const FLY_MS = 330;

/** What the parent can ask the card to do (the ✕ / ♥ buttons under the card use this). */
export interface SwipeHandle {
  fly: (like: boolean) => void;
}

export default function SwipeCard({ item, onDecide, ref }: {
  item: EventOut;
  onDecide: (like: boolean) => void;
  ref?: React.Ref<SwipeHandle>;
}) {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const moved = useRef(false); // a drag must not also count as a tap on "ดูเพิ่ม"
  const scam = scamWarning(item);
  const free = item.event.fee_amount === 0;

  const fly = (like: boolean) => {
    setDragging(false);
    setDx(like ? FLY : -FLY);
    setTimeout(() => onDecide(like), FLY_MS); // let the fly-off animation finish first
  };
  // React 19 passes `ref` like a normal prop; this exposes fly() to the parent.
  useImperativeHandle(ref, () => ({ fly }));

  const down = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    moved.current = false;
    setDragging(true);
  };
  const move = (e: React.PointerEvent) => {
    if (!dragging) return;
    const d = e.clientX - startX.current;
    if (!moved.current && Math.abs(d) > 5) {
      moved.current = true;
      e.currentTarget.setPointerCapture(e.pointerId); // a real drag now: keep the events
    }
    setDx(d);
  };
  const up = () => {
    if (!dragging) return;
    if (Math.abs(dx) > THRESHOLD) fly(dx > 0);
    else {
      setDragging(false);
      setDx(0);
    }
  };

  // Stamps fade in as you drag: 0 at rest, fully visible at the threshold.
  const likeOpacity = Math.min(1, Math.max(0, dx / 110));
  const skipOpacity = Math.min(1, Math.max(0, -dx / 110));
  const gone = Math.abs(dx) >= FLY;

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) up(); }}
      className="absolute inset-0 flex cursor-grab touch-pan-y select-none flex-col overflow-hidden rounded-[26px] bg-card shadow-[0_18px_40px_rgb(0_0_0/35%)] active:cursor-grabbing"
      style={{
        transform: `translateX(${dx}px) rotate(${dx / (gone ? 18 : 16)}deg)`,
        opacity: gone ? 0 : 1,
        // No transition while the finger is down (card sticks to it); smooth when let go.
        transition: dragging ? "none" : `transform ${FLY_MS}ms cubic-bezier(.2,.8,.2,1), opacity ${FLY_MS}ms`,
      }}
    >
      <div className="relative min-h-0 flex-1">
        <EventPicture item={item} live className="absolute inset-0" />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[rgb(18_20_28/55%)] px-3 py-1 text-xs font-bold text-white">{categoryLabel(item)}</span>
        {free && !scam && <span className="absolute right-3.5 top-3.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-deep">Free</span>}
        {scam && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[rgb(20_10_10/72%)] p-6 text-center text-white">
            <ScoutLogo face="alarm" className="h-[86px] w-20" />
            <b className="text-lg">{tr("Scout ว่าน่าสงสัย", "Scout thinks this is suspicious")}</b>
            <span className="text-sm text-white/85">{scam}</span>
          </div>
        )}
        <span aria-hidden="true" style={{ opacity: likeOpacity }}
          className="absolute left-5 top-10 -rotate-[14deg] rounded-xl border-[3px] border-teal px-3.5 py-1 text-[22px] font-bold text-teal">{tr("สนใจ", "Save")}</span>
        <span aria-hidden="true" style={{ opacity: skipOpacity }}
          className="absolute right-5 top-10 rotate-[14deg] rounded-xl border-[3px] border-coral px-3.5 py-1 text-[22px] font-bold text-coral">{tr("ข้าม", "Skip")}</span>
      </div>

      <div className="flex flex-col gap-2 px-[18px] pb-[18px] pt-4">
        <h2 className="line-clamp-2 text-2xl font-semibold leading-tight">{item.event.name}</h2>
        <p className="flex items-center justify-between gap-3 text-sm text-muted">
          <span className="min-w-0 truncate">{subline(item)}</span>
          <Link href={`/events/${item.id}`} draggable={false}
            onClick={(e) => { if (moved.current) e.preventDefault(); }}
            className="shrink-0 font-semibold text-link">
            {tr("ดูเพิ่ม", "Details")} →
          </Link>
        </p>
        <div className="grid grid-cols-3 gap-2">
          {facts(item).map((f) => (
            <div key={f.label} className="rounded-xl bg-inner px-2.5 py-1.5 text-[11px] text-muted">
              {f.label}<b className="block truncate text-sm text-ink">{f.value}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
