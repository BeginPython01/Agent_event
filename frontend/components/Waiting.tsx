"use client";
// What a page shows until its data is there: grey shapes where the content will be, and the reason
// when it takes long. The free server falls asleep when nobody uses it and needs up to a minute to
// wake up. Saying so is better than "loading..." for a minute, which looks like a broken app.

import { useEffect, useState } from "react";
import { ScoutLogo } from "@/components/art";
import { tr } from "@/lib/lang";

/** Turns true when we have been waiting for more than 3 seconds. */
export function useSlow(waiting: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!waiting) return;
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, [waiting]);
  return slow;
}

export const wakingText = () => tr(
  "Scout กำลังตื่น ขอเวลาไม่เกิน 1 นาทีนะ (server ฟรีจะหลับตอนไม่มีคนใช้)",
  "Scout is waking up. This can take up to a minute (the free server sleeps when nobody uses it).",
);

export default function Waiting({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  const slow = useSlow(!error);
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-5 py-16 text-center">
        <ScoutLogo face="unsure" className="h-20 w-[74px]" />
        <p className="max-w-xs text-sm text-muted">{error}</p>
        <button type="button" onClick={onRetry} className="h-[46px] rounded-[14px] bg-primary px-6 font-semibold text-white transition-transform active:scale-[0.96]">
          {tr("ลองใหม่", "Try again")}
        </button>
      </div>
    );
  }
  return (
    <div role="status" aria-label={tr("กำลังโหลด", "Loading")} className="flex flex-col gap-2.5 px-[18px] py-5">
      <span className="anim-wait h-12 rounded-[14px] bg-card" />
      {slow && (
        <p className="anim-msg flex items-center gap-3 rounded-[18px] bg-card p-3 text-sm">
          <ScoutLogo face="smile" className="anim-bob h-12 w-11" />{wakingText()}
        </p>
      )}
      {[0, 1, 2, 3].map((i) => <span key={i} className="anim-wait h-20 rounded-[18px] bg-card" style={{ animationDelay: `${i * 0.12}s` }} />)}
    </div>
  );
}
