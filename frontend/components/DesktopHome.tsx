"use client";
// Home on a big screen (lg, 1024px+), from the desktop design demo:
// top bar (search, swipe, websites) -> chart of open events -> grouped event list on the
// left, "สรุป" card with Scout on the right. The phone list in app/page.tsx is unchanged;
// the page shows one or the other with CSS (hidden / lg:block).
// What goes in each group and the numbers live in lib/desktopView.ts.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ScoutLogo, ScoutMascot } from "@/components/art";
import { EventPicture } from "@/components/art/EventPicture";
import { HeartIcon } from "@/components/Icons";
import { desktopGroups, openOverTime, summaryCounts, timeLeftPct } from "@/lib/desktopView";
import { categoryLabel, colorFor, deadlineDays, scamWarning, subline } from "@/lib/eventView";
import { thaiDate } from "@/lib/format";
import type { EventOut } from "@/lib/types";
import DeadlineChart from "./DeadlineChart";

const RANGES = [{ days: 30, label: "30 วัน" }, { days: 14, label: "14 วัน" }, { days: 7, label: "7 วัน" }];
const BTN = "inline-flex h-10 items-center gap-2 rounded-[10px] border border-line bg-card px-3.5 font-semibold transition-colors hover:bg-inner";

interface Props {
  events: EventOut[];
  query: string;
  setQuery: (q: string) => void;
  newCount: number;
  onSwipe: () => void;
  onToggleSave: (e: EventOut, button: Element) => void;
}

export default function DesktopHome({ events, query, setQuery, newCount, onSwipe, onToggleSave }: Props) {
  const [range, setRange] = useState(30);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [sumMode, setSumMode] = useState<"n" | "p">("n");
  const groups = desktopGroups(events, query);
  const points = openOverTime(events, range);
  const sum = summaryCounts(events);
  const toggle = (k: string) => setClosed((old) => { const s = new Set(old); if (s.has(k)) s.delete(k); else s.add(k); return s; });

  const group = (key: string, title: string, sub: string, rows: EventOut[]) => (
    <section key={key} className="mb-5 overflow-hidden rounded-[18px] border border-line bg-card">
      <button type="button" onClick={() => toggle(key)} aria-expanded={!closed.has(key)} className="flex w-full items-center gap-3 px-5 py-4 text-start">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"
          className={`text-muted transition-transform ${closed.has(key) ? "-rotate-90" : ""}`}><path d="m4 6 4 4 4-4" /></svg>
        <h3 className="text-lg font-semibold">{title}</h3>
        <span className="text-muted">{sub}</span>
        <span className="ms-auto text-lg font-semibold">{rows.length} งาน</span>
      </button>
      {/* Grid rows 1fr -> 0fr animates the height when a group opens or closes. */}
      <div className={`grid transition-[grid-template-rows] duration-300 ${closed.has(key) ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}>
        <div className="overflow-hidden">
          {rows.length === 0 && (
            <p className="flex items-center gap-3 border-t border-line px-5 py-6 text-muted"><ScoutLogo face="unsure" className="h-10 w-10" />ยังไม่มีงานในกลุ่มนี้</p>
          )}
          {rows.map((e, i) => <Row key={e.id} e={e} i={i} onToggleSave={onToggleSave} />)}
        </div>
      </div>
    </section>
  );

  return (
    <div className="hidden px-6 pb-8 lg:block">
      <div className="flex items-center gap-2.5 py-4">
        <h1 className="flex-1 text-[22px] font-semibold">Events</h1>
        {query && <button type="button" onClick={() => setQuery("")} className="px-2 font-semibold text-link">ล้าง</button>}
        <label className={`${BTN} cursor-text font-normal`}>
          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="#A9AEBF" strokeWidth="2" fill="none" /><path d="M12 12l4 4" stroke="#A9AEBF" strokeWidth="2" strokeLinecap="round" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหา event" aria-label="ค้นหา event"
            className="w-44 bg-transparent outline-none placeholder:text-dim" />
        </label>
        {newCount > 0 && (
          <button type="button" onClick={onSwipe} className={BTN}>
            <span className="rounded-full bg-primary px-1.5 text-xs text-white">{newCount}</span> ปัดเลือก event ใหม่
          </button>
        )}
        <span className="mx-1 h-6 w-px bg-line" />
        <Link href="/settings#sites" className={BTN}>แก้เว็บที่ติดตาม</Link>
        <Link href="/settings#sites" className={`${BTN} border-primary bg-primary text-white hover:bg-[#7397FF]`}>+ เพิ่มเว็บ</Link>
      </div>

      <section className="rounded-[18px] border border-line bg-card px-6 pb-4 pt-5">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="text-[13px] text-muted">Event ที่ยังสมัครได้ ในอีก {range} วัน</p>
            <p className="mt-1 flex items-baseline gap-3">
              <b className="text-[30px] font-bold tracking-tight">{points[0]?.count ?? 0} งาน</b>
              <span className="font-semibold text-[#FF8A7A]">−{(points[0]?.count ?? 0) - (points[points.length - 1]?.count ?? 0)}</span>
              <span className="font-medium text-muted">จะปิดรับภายใน {range} วัน</span>
            </p>
          </div>
          <div className="flex rounded-full bg-bg p-[3px]" role="tablist" aria-label="ช่วงเวลา">
            {RANGES.map((r) => (
              <button key={r.days} type="button" role="tab" aria-selected={r.days === range} onClick={() => setRange(r.days)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors ${r.days === range ? "bg-inner text-ink" : "text-muted"}`}>{r.label}</button>
            ))}
          </div>
        </div>
        <div key={range} className="mt-3"><DeadlineChart points={points} /></div>
      </section>

      <div className="mt-5 grid grid-cols-[1fr_320px] items-start gap-5">
        <div>
          {group("soon", "ใกล้ปิดรับ", "ภายใน 7 วัน", groups.soon)}
          {group("open", "เปิดรับอยู่", "ยังมีเวลา", groups.open)}
          {groups.flagged.length > 0 && group("flagged", "Scout ไม่แนะนำ", "ดูน่าสงสัย", groups.flagged)}
          <p className="text-center text-xs text-dim">Scout เป็น AI อาจอ่านผิดได้ เช็กกับเว็บผู้จัดก่อนสมัคร</p>
        </div>

        <aside className="sticky top-4 overflow-hidden rounded-[18px] border border-line bg-card">
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <h3 className="flex-1 text-lg font-semibold">สรุป</h3>
            <div className="flex rounded-full bg-bg p-[3px]">
              {(["n", "p"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setSumMode(m)}
                  className={`rounded-full px-3 py-1 text-[13px] font-semibold ${sumMode === m ? "bg-inner text-ink" : "text-muted"}`}>
                  {m === "n" ? "จำนวน" : "เปอร์เซ็นต์"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-between px-5 pt-3 text-base font-semibold">เปิดรับทั้งหมด<b>{sum.total} งาน</b></div>
          {([["สมัครได้", sum.eligible, "#4FD1A5"], ["ต้องเช็ก", sum.unsure, "#ECC24E"], ["Saved", sum.saved, "#FF8A7A"], ["น่าสงสัย", sum.flagged, "#FF8E78"]] as const).map(([label, n, color]) => (
            <div key={label} className="px-5 py-2.5">
              <div className="flex justify-between font-semibold">
                <span className="flex items-center gap-2 font-medium text-muted"><i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />{label}</span>
                {sumMode === "n" ? `${n} งาน` : `${sum.total ? Math.round((n / sum.total) * 100) : 0}%`}
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-inner">
                <i className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${sum.total ? Math.min(100, (n / sum.total) * 100) : 0}%`, background: color }} />
              </div>
            </div>
          ))}
          <div className="mt-2 flex items-end gap-2.5 border-t border-line px-4 pb-4 pt-3">
            <ScoutMascot face={sum.soon ? "grin" : "smile"} className="h-[82px] w-[74px]" />
            <p className="anim-msg mb-2 rounded-[14px] rounded-bl bg-inner px-3 py-2.5 text-[13px] leading-relaxed">
              {sum.soon ? <>สัปดาห์นี้มี <b className="text-[#ECC24E]">{sum.soon} งาน</b>ที่ใกล้ปิดรับ อย่าลืมสมัครนะ!</> : "สัปดาห์นี้ยังไม่มีงานใกล้ปิดรับ สบายๆ ได้"}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ e, i, onToggleSave }: { e: EventOut; i: number; onToggleSave: Props["onToggleSave"] }) {
  const left = deadlineDays(e);
  const scam = scamWarning(e);
  const hot = left !== null && left <= 3;
  const router = useRouter();
  // The whole row opens the event (mouse). The name is a real link too (keyboard / screen reader).
  // Not one big <Link>: the heart button inside it would be a button inside a link.
  return (
    <div onClick={() => router.push(`/events/${e.id}`)} style={{ animationDelay: `${i * 0.04}s` }}
      className="anim-rise grid cursor-pointer grid-cols-[64px_minmax(0,1fr)_170px_110px_36px] items-center gap-4 border-t border-line px-5 py-3.5 transition-colors hover:bg-[#292A33]">
      <EventPicture item={e} className="h-[52px] w-16 rounded-xl" />
      <span className="min-w-0">
        <Link href={`/events/${e.id}`} onClick={(ev) => ev.stopPropagation()} className="block truncate text-base font-semibold hover:underline">{e.event.name}</Link>
        <span className="mt-0.5 flex items-center gap-2 text-muted">
          <span className="shrink-0 rounded-full px-2.5 text-xs font-semibold text-[#15171F]" style={{ background: colorFor(e) }}>{categoryLabel(e)}</span>
          <span className="truncate">{subline(e)}</span>
        </span>
      </span>
      <span className="flex flex-col gap-1.5 text-xs text-dim">
        {scam ? "Scout ไม่แนะนำ" : left === null ? "ไม่ระบุวันปิดรับ" : "เวลาที่เหลือก่อนปิดรับ"}
        <span className="h-1.5 overflow-hidden rounded-full bg-inner">
          <i className="anim-fill block h-full rounded-full" style={{ width: `${timeLeftPct(e)}%`, background: scam ? "#FF8E78" : hot ? "#FF8A7A" : "#5B84FF", animationDelay: `${i * 0.05}s` }} />
        </span>
      </span>
      <span className="text-end">
        <b className="block text-base font-semibold">{e.event.registration_deadline ? thaiDate(e.event.registration_deadline) : "—"}</b>
        <span className={`text-[13px] ${hot ? "text-[#FF8A7A]" : "text-muted"}`}>{left === null ? "ไม่ระบุ" : left === 0 ? "ปิดวันนี้" : `อีก ${left} วัน`}</span>
      </span>
      <button type="button" aria-label={e.lane ? "เอาออกจาก Saved" : "เก็บไว้ใน Saved"} aria-pressed={e.lane !== null}
        onClick={(ev) => { ev.stopPropagation(); onToggleSave(e, ev.currentTarget); }}
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-inner ${e.lane ? "text-[#FF8A7A]" : "text-dim hover:text-ink"}`}>
        <HeartIcon size={18} filled={e.lane !== null} />
      </button>
    </div>
  );
}
