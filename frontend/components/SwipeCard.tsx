"use client";
// One event as a big v3 picture card you can drag left (skip) or right (interested).
//
// How the drag works, in plain steps:
// 1. pointer down  -> remember where the finger started
// 2. pointer move  -> dx = how far it moved sideways; the card follows and tilts by dx.
//                     Once it really moves (> 5 px) we call setPointerCapture, so the events
//                     keep coming to this card even if the finger leaves it.
//                     Why not capture right away on pointer down? A captured mouse click is
//                     sent to the card instead of the link under it, so "ดูเพิ่ม" would do
//                     nothing on a computer. Capturing only when dragging keeps taps working.
// 3. pointer up    -> past THRESHOLD? fly off and tell the parent. Not far enough? spring back.
// Pointer events cover mouse, touch and pen with one set of handlers.

import Link from "next/link";
import { useImperativeHandle, useRef, useState } from "react";
import { EligibilityChip } from "./ui";
import { artFor, kicker, whenWhere } from "@/lib/eventView";
import type { EventOut } from "@/lib/types";

const THRESHOLD = 100; // px of sideways drag that counts as a decision
const FLY = 560; // px the card travels when it leaves the screen
const FLY_MS = 260;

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
  const art = artFor(item);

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
  const likeOpacity = Math.min(1, Math.max(0, dx / THRESHOLD));
  const skipOpacity = Math.min(1, Math.max(0, -dx / THRESHOLD));

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) up(); }}
      className="anim-card-in absolute inset-0 cursor-grab touch-pan-y select-none overflow-hidden rounded-[36px] active:cursor-grabbing"
      style={{
        background: art.bg,
        transform: `translateX(${dx}px) rotate(${dx / 16}deg)`,
        // No transition while the finger is down (card sticks to it); smooth when let go.
        transition: dragging ? "none" : `transform ${FLY_MS}ms cubic-bezier(0.22,1,0.36,1)`,
      }}
    >
      {/* 3D-looking shapes floating in the picture */}
      <span aria-hidden="true" className="anim-drift absolute left-[12%] top-[14%] h-32 w-32 rounded-full shadow-[0_30px_50px_rgb(0_0_0/45%)]" style={{ background: art.sphere }} />
      <span aria-hidden="true" className="anim-drift absolute right-[9%] top-[38%] h-24 w-24 rotate-[18deg] rounded-[28px] shadow-[0_24px_40px_rgb(0_0_0/40%)] [animation-delay:-2s]" style={{ background: art.cube }} />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-b from-transparent to-black/90" />

      <div className="absolute left-4 top-4"><EligibilityChip status={item.eligibility.status} /></div>

      <span aria-hidden="true" style={{ opacity: likeOpacity }}
        className="absolute left-5 top-20 -rotate-12 rounded-xl border-[3px] border-teal px-3.5 py-1 text-2xl font-bold text-teal">สนใจ</span>
      <span aria-hidden="true" style={{ opacity: skipOpacity }}
        className="absolute right-5 top-20 rotate-12 rounded-xl border-[3px] border-coral px-3.5 py-1 text-2xl font-bold text-coral">ข้าม</span>

      <div className="absolute inset-x-6 bottom-6">
        <p className="text-sm font-semibold tracking-[0.12em] text-primary">— {kicker(item)}</p>
        <h2 className="mt-1 line-clamp-2 text-3xl font-bold leading-tight text-balance">{item.event.name}</h2>
        <div className="mt-2 flex items-center justify-between gap-3 text-sm text-[#d8d2ca]">
          <span className="min-w-0 truncate">{whenWhere(item)}</span>
          <Link href={`/events/${item.id}`} draggable={false}
            onClick={(e) => { if (moved.current) e.preventDefault(); }}
            className="shrink-0 py-2 font-semibold text-primary">
            ดูเพิ่ม →
          </Link>
        </div>
      </div>
    </div>
  );
}
