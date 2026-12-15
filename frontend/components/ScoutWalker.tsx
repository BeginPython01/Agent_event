"use client";
// Scout walking around the strip at the top of the chat (from the design demo).
// Every few seconds it picks a random spot and walks there; when it stops, it waves.
//
// How: `x` is Scout's left position in px. Changing it with a CSS transition makes it slide;
// the "walking" class moves the legs while it slides (globals.css). The transition time grows
// with the distance, so Scout always walks at the same speed.

import { useEffect, useRef, useState } from "react";
import { ScoutMascot, type Face } from "./art";

const WIDTH = 82;

export default function ScoutWalker({ face }: { face: Face }) {
  const stage = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -90, ms: 0, left: false, walking: false });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPos({ x: 30, ms: 0, left: false, walking: false });
      return;
    }
    let stopTimer: ReturnType<typeof setTimeout>;
    const walkTo = (x: number) => {
      setPos((p) => {
        const ms = Math.max(600, Math.abs(x - p.x) * 12);
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => setPos((q) => ({ ...q, walking: false })), ms);
        return { x, ms, left: x < p.x, walking: true };
      });
    };
    const enter = setTimeout(() => walkTo(30), 80); // walks in from the left edge
    const wander = setInterval(() => {
      const room = (stage.current?.clientWidth ?? 300) - WIDTH - 10;
      walkTo(10 + Math.random() * room);
    }, 5200);
    return () => { clearTimeout(enter); clearTimeout(stopTimer); clearInterval(wander); };
  }, []);

  return (
    <div ref={stage} aria-hidden="true" className="relative h-[118px] shrink-0 overflow-hidden border-b border-line">
      <div className="absolute inset-x-0 bottom-3 h-0.5 bg-[repeating-linear-gradient(90deg,var(--line)_0_10px,transparent_10px_18px)]" />
      <div className={`absolute bottom-2.5 h-[92px] ${pos.walking ? "walking" : "waving"}`}
        style={{ width: WIDTH, left: pos.x, transition: `left ${pos.ms}ms linear` }}>
        <div className="h-full w-full transition-transform duration-300" style={{ transform: pos.left ? "scaleX(-1)" : undefined }}>
          <ScoutMascot face={face} className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
