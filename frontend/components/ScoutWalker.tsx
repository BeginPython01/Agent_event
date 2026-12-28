"use client";
// Scout walking around the strip at the top of the chat.
// It walks a short way, stops, waves for a few seconds, then picks a new spot.
//
// Why requestAnimationFrame and not CSS keyframes: the legs have to match how far Scout really
// moved, also while it speeds up and slows down. With CSS the slide and the legs were two separate
// animations, so on a wide screen the feet skated and the walk was cut off half way.
// Here one loop moves everything: distance walked -> step -> pose (lib/walk.ts).
// The loop only runs during a walk. While Scout stands still nothing is calculated.

import { useEffect, useRef, useState } from "react";
import { ScoutMascot, type Face } from "./art";
import { poseAt, STEP_LENGTH } from "@/lib/walk";

const WIDTH = 82; // px on screen
const UNIT = WIDTH / 180; // px per unit of the mascot drawing (its viewBox is 180 wide)
const MAX_SPEED = 46; // px per second
const ACCEL = 130; // px per second, per second
const EDGE = 10; // px kept free on both sides
const NEAR = 80, FAR = 240; // a walk is this long, on a phone and on a wide screen alike

/** A new spot to walk to: not too close, not too far, and inside the strip. */
function nextSpot(x: number, room: number): number {
  const distance = NEAR + Math.random() * (FAR - NEAR);
  const goRight = x + distance <= room && (x - distance < EDGE || Math.random() < 0.5);
  return Math.max(EDGE, Math.min(room, goRight ? x + distance : x - distance));
}

export default function ScoutWalker({ face }: { face: Face }) {
  const stage = useRef<HTMLDivElement>(null);
  const scout = useRef<HTMLDivElement>(null);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    const el = scout.current!;
    let x = 30, speed = 0, step = 0, turn = 0; // turn: -1 looks left, 0 looks at you, 1 looks right
    let frame = 0;
    let rest: ReturnType<typeof setTimeout>;

    // Put the drawing in the right shape for this moment.
    const draw = (dir: 1 | -1) => {
      const pose = poseAt(step, speed / MAX_SPEED, dir);
      const set = (part: string, attrs: Record<string, string | number>) => {
        const node = el.querySelector(part);
        for (const [name, value] of Object.entries(attrs)) node?.setAttribute(name, String(value));
      };
      el.style.transform = `translateX(${x.toFixed(1)}px)`;
      set(".leg-left", { d: pose.left.path });
      set(".leg-right", { d: pose.right.path });
      set(".foot-left", { cx: pose.left.footX, cy: pose.left.footY });
      set(".foot-right", { cx: pose.right.footX, cy: pose.right.footY });
      set(".bodyg", { transform: `translate(0 ${pose.bob}) rotate(${turn * 2.5} 88 126)` }); // leans into the walk
      set(".face", { transform: `translate(${turn * 7} 0)` }); // looks where it's going
      set(".armL", { transform: `rotate(${pose.armSwing} 48 102)` });
      set(".armR", { transform: `rotate(${pose.armSwing} 126 100)` });
    };

    const walkTo = (target: number) => {
      const dir = target > x ? 1 : -1;
      let last = performance.now();
      setWalking(true);
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000); // seconds; capped, so coming back to the tab doesn't jump
        last = now;
        const left = Math.abs(target - x);
        const braking = (speed * speed) / (2 * ACCEL); // the distance it takes to stop from this speed
        speed = left > braking ? Math.min(MAX_SPEED, speed + ACCEL * dt) : Math.max(0, speed - ACCEL * dt);
        const moved = Math.min(left, speed * dt);
        x += dir * moved;
        step += moved / (STEP_LENGTH * UNIT);
        turn += (dir * (speed / MAX_SPEED) - turn) * Math.min(1, dt * 7);
        const arrived = speed === 0 || left - moved < 0.2;
        if (arrived) speed = 0;
        draw(dir);
        frame = requestAnimationFrame(arrived ? lookBack : tick);
      };
      // Arrived: turn the face back to the front, then wave and pick the next walk.
      const lookBack = (now: number) => {
        turn -= turn * Math.min(1, ((now - last) / 1000) * 9);
        last = now;
        if (Math.abs(turn) < 0.02) turn = 0;
        draw(dir);
        if (turn === 0) wait();
        else frame = requestAnimationFrame(lookBack);
      };
      frame = requestAnimationFrame(tick);
    };

    const wait = () => {
      setWalking(false);
      rest = setTimeout(() => {
        const room = (stage.current?.clientWidth ?? 300) - WIDTH - EDGE;
        walkTo(nextSpot(x, room));
      }, 2200 + Math.random() * 1600);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(1); // just stand there
      return;
    }
    x = -WIDTH;
    draw(1);
    walkTo(30); // walks in from the left edge
    return () => { cancelAnimationFrame(frame); clearTimeout(rest); };
  }, []);

  return (
    <div ref={stage} data-walker aria-hidden="true" className="relative h-[118px] shrink-0 overflow-hidden border-b border-line">
      <div className="absolute inset-x-0 bottom-3 h-0.5 bg-[repeating-linear-gradient(90deg,var(--line)_0_10px,transparent_10px_18px)]" />
      {/* bottom 2px: puts the soles on the dashed line */}
      <div ref={scout} className={`absolute bottom-0.5 left-0 h-[92px] will-change-transform ${walking ? "" : "waving"}`} style={{ width: WIDTH, transform: `translateX(${-WIDTH}px)` }}>
        <ScoutMascot face={face} className="h-full w-full" />
      </div>
    </div>
  );
}
