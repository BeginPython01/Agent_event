"use client";
// The chart on the desktop Home: how many events you can still apply to, day by day.
// Plain SVG (no chart library): one line + a soft area under it, and a hover tooltip.
// The numbers come from lib/desktopView.ts (openOverTime).

import { useRef, useState } from "react";
import { shortDate } from "@/lib/format";
import { tr } from "@/lib/lang";

const W = 1000, H = 260, L = 40, B = 26, T = 10; // drawing size; the SVG scales to its box

export default function DeadlineChart({ points }: { points: { date: Date; count: number }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return null;

  const max = Math.max(5, Math.ceil(Math.max(...points.map((p) => p.count)) / 5) * 5);
  const x = (i: number) => L + ((W - L - 8) * i) / (points.length - 1);
  const y = (v: number) => T + (H - B - T) * (1 - v / max);
  const line = points.map((p, i) => `${x(i)},${y(p.count)}`).join(" L");
  const step = Math.max(1, Math.round(points.length / 8));
  const iso = (d: Date) => d.toLocaleDateString("en-CA");

  // Mouse x (in pixels) -> nearest day. The SVG is stretched, so convert with the box width.
  const onMove = (ev: React.MouseEvent) => {
    const r = box.current!.getBoundingClientRect();
    const sx = ((ev.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(((sx - L) / (W - L - 8)) * (points.length - 1)))));
  };
  const hp = hover !== null ? points[hover] : null;

  return (
    <div ref={box} className="relative h-[260px] w-full" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="anim-reveal h-full w-full overflow-visible" aria-label={tr("กราฟจำนวน event ที่ยังเปิดรับในแต่ละวัน", "Chart: how many events are still open each day")} role="img">
        <defs>
          <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".4" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <line key={k} x1={L} x2={W} y1={y((max * k) / 5)} y2={y((max * k) / 5)} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={`M${line} L${x(points.length - 1)},${y(0)} L${L},${y(0)} Z`} fill="url(#chart-area)" />
        <path d={`M${line}`} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Labels are HTML (not SVG text) so they don't get stretched with the drawing. */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <span key={k} className="absolute left-0 w-8 -translate-y-1/2 text-right text-[11px] text-dim" style={{ top: `${(y((max * k) / 5) / H) * 100}%` }}>
          {Math.round((max * k) / 5)}
        </span>
      ))}
      {points.map((p, i) => (i % step === 0 && points.length - 1 - i >= step / 2) || i === points.length - 1 ? (
        <span key={i} className={`absolute bottom-0 whitespace-nowrap text-[11px] text-dim ${i === points.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${(x(i) / W) * 100}%` }}>
          {shortDate(iso(p.date))}
        </span>
      ) : null)}
      {hp && hover !== null && (
        <>
          <span className="pointer-events-none absolute bottom-[26px] top-0 w-px bg-dim/50" style={{ left: `${(x(hover) / W) * 100}%` }} />
          <span className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card bg-accent"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(hp.count) / H) * 100}%` }} />
          <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-[10px] border border-line bg-page px-2.5 py-1.5 text-xs"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(hp.count) / H) * 100}%` }}>
            {shortDate(iso(hp.date))}<b className="block text-sm">{hp.count} {tr("งานที่ยังสมัครได้", "still open")}</b>
          </span>
        </>
      )}
    </div>
  );
}
