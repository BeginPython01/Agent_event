"use client";
// Saved ("Clean" design): the events you kept, grouped by step (interested -> applied -> ...).
// One button moves an event to the next step. Tap a row to open the event.

import Link from "next/link";
import { useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { ScoutMascot } from "@/components/art";
import { EventPicture } from "@/components/art/EventPicture";
import { ErrorBox, riseDelay } from "@/components/ui";
import Waiting from "@/components/Waiting";
import { api } from "@/lib/api";
import { rowChip } from "@/lib/eventView";
import { lanes } from "@/lib/format";
import type { Application } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";
import { tr } from "@/lib/lang";

export default function Saved() {
  const { data, error, needsLogin, reload } = useLoad("applications", "events");

  const [actionError, setActionError] = useState<string | null>(null);

  if (needsLogin) return <NeedsLogin />;
  if (!data) return <Waiting error={error} onRetry={reload} />;
  const { applications: apps, events } = data;

  const moveNext = async (a: Application) => {
    const i = lanes().findIndex((l) => l.id === a.lane);
    const next = lanes()[i + 1];
    if (!next) return;
    setActionError(null);
    try {
      await api.setLane(a.event_id, next.id);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    }
  };

  let row = 0; // for the staggered "rise" animation across all sections
  return (
    <div className="px-[18px] py-5">
      <h1 className="text-[26px] font-semibold">Saved</h1>
      <p className="text-[13px] text-muted">{tr("event ที่เก็บไว้ เรียงตามขั้นการสมัคร", "Events you saved, by application step")}</p>
      {actionError && <div className="mt-3"><ErrorBox message={actionError} /></div>}

      {apps.length === 0 && (
        <div className="anim-pop flex flex-col items-center gap-2 py-10 text-center">
          <ScoutMascot face="smile" className="waving h-[120px] w-[108px]" />
          <p className="text-sm text-muted">{tr("ยังไม่มี event ที่เก็บไว้ ลองปัดขวาในโหมดการ์ดที่หน้า Home ดูนะ", "Nothing saved yet. Try swiping right on a card from Home.")}</p>
          <Link href="/" className="mt-1 rounded-[14px] bg-primary px-5 py-3 font-semibold text-white">{tr("ไปหน้า Home", "Go to Home")}</Link>
        </div>
      )}

      {lanes().map((lane, li) => {
        const cards = apps.filter((a) => a.lane === lane.id);
        if (cards.length === 0) return null;
        const next = lanes()[li + 1];
        return (
          <section key={lane.id} aria-label={lane.label} className="mt-[18px]">
            <h2 className="mb-2 text-[15px] font-semibold">{lane.label} <span className="font-normal text-muted">({cards.length})</span></h2>
            <div className="flex flex-col gap-2.5">
              {cards.map((a) => {
                const ev = events.find((e) => e.id === a.event_id);
                const chip = ev ? rowChip(ev) : null;
                return (
                  <div key={a.id} style={riseDelay(row++)} className="anim-rise flex items-center gap-3 rounded-[18px] bg-card p-2">
                    <Link href={`/events/${a.event_id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      {ev && <EventPicture item={ev} className="h-14 w-14 shrink-0 rounded-[14px]" />}
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-[15px] font-semibold">{a.event_name}</strong>
                        {chip && <small className="text-xs text-muted">{chip.text}</small>}
                      </span>
                    </Link>
                    {next && (
                      <button type="button" onClick={() => moveNext(a)} aria-label={tr(`ย้าย ${a.event_name} ไป ${next.label}`, `Move ${a.event_name} to ${next.label}`)}
                        className="shrink-0 rounded-[10px] bg-inner px-3 py-2 text-xs font-semibold transition-transform active:scale-95">
                        {next.label} →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
