"use client";
// Calendar ("Clean" design): a month grid with colored dots, the chosen day's events below,
// and Scout asking once "add this to Google Calendar?".
// Dots come from /me/calendar (event days and deadlines of the events you saved).
// Adding goes through a confirm sheet, then opens Google Calendar where YOU press Save
// (lib/calendar.ts explains why). Scout never adds anything by itself.

import { useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { ScoutLogo } from "@/components/art";
import { EventPicture } from "@/components/art/EventPicture";
import { ConfirmSheet, useToast } from "@/components/Feedback";
import { ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { weekdays, googleCalendarUrl, isoDay, itemsOn, monthCells, monthTitle } from "@/lib/calendar";
import { colorFor } from "@/lib/eventView";
import { shortDate } from "@/lib/format";
import type { CalendarItem } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";
import { tr } from "@/lib/lang";

export default function CalendarPage() {
  const { data, error, needsLogin } = useLoad(() => Promise.all([api.calendar(60), api.events()]));
  const today = isoDay(new Date());
  const [month, setMonth] = useState(() => ({ y: new Date().getFullYear(), m: new Date().getMonth() }));
  const [selected, setSelected] = useState(today);
  const [confirm, setConfirm] = useState<CalendarItem | null>(null);
  const [hideSuggest, setHideSuggest] = useState(false);
  const [toast, showToast] = useToast();

  if (needsLogin) return <NeedsLogin />;
  if (error) return <div className="p-5"><ErrorBox message={error} /></div>;
  if (!data) return <p className="p-5 text-muted">{tr("กำลังโหลด…", "Loading…")}</p>;
  const [items, events] = data;

  const eventOf = (item: CalendarItem) => events.find((e) => e.id === item.event_id);
  const dayItems = itemsOn(items, selected);
  // Scout's one suggestion: the next event day you saved (deadlines are only reminders).
  const suggest = items.find((i) => i.kind === "event" && i.date >= today);
  const shift = (n: number) => setMonth(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }));

  const add = (item: CalendarItem) => {
    window.open(googleCalendarUrl(item, eventOf(item)?.event), "_blank", "noopener,noreferrer");
    showToast(tr("เปิด Google Calendar แล้ว กด Save ที่นั่นเพื่อเพิ่ม", "Google Calendar is open. Press Save there to add it."));
    if (item === suggest) setHideSuggest(true);
  };

  return (
    <div className="px-[18px] py-5">
      <h1 className="mb-1 text-[28px] font-semibold">Calendar</h1>
      <p className="mb-3.5 text-[13px] text-muted">{tr("วันงานและวันปิดรับของ event ที่เก็บไว้ · Scout ไม่เพิ่มอะไรลง Google Calendar จนกว่าเราจะกดยืนยัน", "Dates and deadlines of your saved events. Scout adds nothing to Google Calendar until you confirm.")}</p>

      <div className="rounded-[20px] bg-card p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} aria-label={tr("เดือนก่อน", "Previous month")} className="h-9 w-9 rounded-[10px] bg-inner text-lg">‹</button>
          <b>{monthTitle(month.y, month.m)}</b>
          <button type="button" onClick={() => shift(1)} aria-label={tr("เดือนถัดไป", "Next month")} className="h-9 w-9 rounded-[10px] bg-inner text-lg">›</button>
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {weekdays().map((d) => <span key={d} className="text-xs text-dim">{d}</span>)}
          {monthCells(month.y, month.m).map((iso, i) => {
            if (!iso) return <span key={`e${i}`} />;
            const first = itemsOn(items, iso)[0];
            const ev = first && eventOf(first);
            const isSel = iso === selected;
            return (
              <button key={iso} type="button" onClick={() => setSelected(iso)} aria-pressed={isSel}
                aria-label={`${shortDate(iso)}${first ? tr(` มี ${itemsOn(items, iso).length} รายการ`, `: ${itemsOn(items, iso).length} item(s)`) : ""}`}
                className="flex h-10 flex-col items-center gap-0.5 text-sm">
                <span className={`h-[30px] w-[30px] rounded-full leading-[30px] transition-[background,transform] duration-200 ${
                  isSel ? "scale-[1.08] bg-primary text-white" : iso === today ? "border-[1.5px] border-primary leading-[27px]" : ""}`}>
                  {Number(iso.slice(8))}
                </span>
                <i className="h-1.5 w-1.5 rounded-full" style={{ background: first ? (ev ? colorFor(ev) : "#5B84FF") : "transparent" }} />
              </button>
            );
          })}
        </div>
      </div>

      <div key={selected} className="mt-3.5 flex flex-col gap-2">
        {dayItems.map((item) => {
          const ev = eventOf(item);
          return (
            <div key={`${item.event_id}-${item.kind}`} className="anim-rise flex items-center gap-2.5 rounded-[14px] bg-card p-2">
              {ev && <EventPicture item={ev} className="h-11 w-11 shrink-0 rounded-[10px]" />}
              <div className="min-w-0 flex-1 text-sm">
                <span className="block truncate">{item.name}</span>
                <small className="block text-xs text-muted">{shortDate(item.date)} · {item.kind === "deadline" ? tr("วันปิดรับสมัคร", "Application deadline") : tr("วันงาน", "Event day")}</small>
              </div>
              <button type="button" onClick={() => setConfirm(item)} className="shrink-0 rounded-[10px] bg-inner px-3 py-2 text-xs font-semibold">+ Google</button>
            </div>
          );
        })}
        {dayItems.length === 0 && <p className="py-2.5 text-center text-sm text-muted">{shortDate(selected)} {tr("ว่าง ไม่มี event", "is free, no events")}</p>}
      </div>

      {suggest && !hideSuggest && (
        <div className="mt-3.5 flex flex-col gap-2.5 rounded-[18px] bg-card p-3.5">
          <div className="flex items-center gap-2.5 text-sm">
            <ScoutLogo face="unsure" className="h-[52px] w-12" />
            <span>{tr("เพิ่ม", "Add")} <b>{suggest.name}</b> ({shortDate(suggest.date)}) {tr("ลง Google Calendar ไหม?", "to Google Calendar?")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setConfirm(suggest)} className="h-[50px] rounded-[14px] bg-primary font-semibold text-white active:scale-[0.96]">{tr("เพิ่มเลย", "Add it")}</button>
            <button type="button" onClick={() => { setHideSuggest(true); showToast(tr("โอเค ไว้ค่อยถามใหม่", "OK, I'll ask again later")); }}
              className="h-[50px] rounded-[14px] bg-inner font-semibold active:scale-[0.96]">{tr("ยังก่อน", "Not now")}</button>
          </div>
        </div>
      )}
      {items.length === 0 && <p className="mt-3 text-center text-sm text-muted">{tr("ยังไม่มีนัด เก็บ event ไว้ใน Saved แล้ววันงานจะขึ้นที่นี่", "Nothing here yet. Save an event and its dates will show up here.")}</p>}

      <ConfirmSheet open={confirm !== null} title={tr("ยืนยันเพิ่มลง Google Calendar", "Add to Google Calendar?")}
        text={confirm ? `${confirm.kind === "deadline" ? tr("ปิดรับสมัคร: ", "Deadline: ") : ""}${confirm.name} · ${shortDate(confirm.date)} ${tr("(Scout จะเปิด Google Calendar ให้ คุณกด Save เองที่นั่น)", "(Scout opens Google Calendar, you press Save there)")}` : ""}
        ok={tr("เพิ่มเลย", "Add it")} onOk={() => confirm && add(confirm)} onClose={() => setConfirm(null)} />
      {toast}
    </div>
  );
}
