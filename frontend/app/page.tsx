"use client";
// Home ("Clean" design): a LIST of events, with an optional swipe mode.
// Top to bottom: search + Scout -> blue "N event ใหม่" banner (opens swipe mode)
// -> websites Scout watches -> tabs (open / new / closing soon) -> event list.
//
// Where each swipe goes (same as before the redesign):
// - right (♥) = "interested": saved on the server (PUT /me/applications), shows up in Saved
// - left (✕)  = skip: kept in this browser only (localStorage), nothing sent to the server
// Undo takes back the last swipe of this visit, including the server save.
// The rules (what each tab shows, what's in the deck) live in lib/deck.ts.

import Link from "next/link";
import { useEffect, useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import SwipeMode from "@/components/SwipeMode";
import { EventArt, ScoutLogo, type ArtKey } from "@/components/art";
import { EventPicture } from "@/components/art/EventPicture";
import { Avatar, useGoogleName } from "@/components/Avatar";
import DesktopHome from "@/components/DesktopHome";
import FirstSite from "@/components/FirstSite";
import { burstFrom, useToast } from "@/components/Feedback";
import { ErrorBox, riseDelay } from "@/components/ui";
import Waiting from "@/components/Waiting";
import { api } from "@/lib/api";
import { nextRun } from "@/lib/desktopView";
import { listTabs, buildDeck, canSave, listRows, loadSkipped, saveSkipped, siteTiles, type TabId } from "@/lib/deck";
import { rowChip, subline } from "@/lib/eventView";
import type { EventOut } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";
import { tr } from "@/lib/lang";

const SITE_ART: ArtKey[] = ["hack", "work", "camp", "data", "talk"]; // just to give each tile a picture
const CHIP_TONE = { warn: "bg-brick-bg text-brick", hot: "bg-coral-bg text-coral", plain: "bg-inner text-ink/80" };

export default function Home() {
  const { data, error, needsLogin, reload } = useLoad("events", "watched");
  const [tab, setTab] = useState<TabId>("open");
  const [query, setQuery] = useState("");
  const me = useGoogleName(); // name + photo for the profile button (top right)
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const [history, setHistory] = useState<{ id: number; like: boolean }[]>([]); // this visit's swipes, for undo
  const [swipeTotal, setSwipeTotal] = useState<number | null>(null); // null = swipe mode closed
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, showToast] = useToast();

  useEffect(() => setSkipped(loadSkipped()), []); // localStorage exists only in the browser

  if (needsLogin) return <NeedsLogin />;
  if (!data) return <Waiting error={error} onRetry={reload} />;
  const { events, watched } = data;

  const decided = new Set(history.map((h) => h.id));
  const liked = history.filter((h) => h.like).length;
  const deck = buildDeck(events, skipped, decided);
  const rows = listRows(events, tab, query, skipped);
  const tabIndex = listTabs().findIndex((t) => t.id === tab);

  const decide = async (item: EventOut, like: boolean, button: Element | null) => {
    setActionError(null);
    if (like && !canSave(item)) {
      // Scout won't save a suspicious event, even on a right swipe. It counts as a skip.
      showToast(tr("Scout ไม่เก็บอันนี้ให้ เพราะน่าสงสัย", "Scout won't save this one: it looks suspicious"));
      like = false;
    }
    setHistory((h) => [...h, { id: item.id, like }]);
    if (!like) {
      const s = new Set(skipped).add(item.id);
      setSkipped(s);
      saveSkipped(s);
      return;
    }
    burstFrom(button);
    try {
      await api.setLane(item.id, "interested");
    } catch (e) {
      setHistory((h) => h.filter((x) => x.id !== item.id)); // put the card back
      setActionError(e instanceof Error ? e.message : String(e));
    }
  };

  const undo = async () => {
    const last = history[history.length - 1];
    if (!last) return;
    try {
      if (last.like) await api.removeFromBoard(last.id);
      else {
        const s = new Set(skipped);
        s.delete(last.id);
        setSkipped(s);
        saveSkipped(s);
      }
      setHistory((h) => h.slice(0, -1));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    }
  };

  const closeSwipe = () => {
    setSwipeTotal(null);
    // Saved events now have a lane on the server: refresh, then forget this visit's swipes.
    reload().then(() => setHistory([]));
  };

  // Heart on the desktop list: same server calls as a right swipe / undo.
  const toggleSave = async (item: EventOut, button: Element) => {
    setActionError(null);
    try {
      if (item.lane) {
        await api.removeFromBoard(item.id);
        showToast(tr("เอาออกจาก Saved แล้ว", "Removed from Saved"));
      } else if (!canSave(item)) {
        showToast(tr("Scout ไม่เก็บอันนี้ให้ เพราะน่าสงสัย", "Scout won't save this one: it looks suspicious"));
        return;
      } else {
        burstFrom(button);
        await api.setLane(item.id, "interested");
        showToast(tr("เก็บไว้ใน Saved แล้ว", "Saved"));
      }
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    }
  };

  const firstSite = watched.length === 0 && (
    <FirstSite onError={setActionError}
      onAdded={() => { showToast(tr(`เพิ่มแล้ว Scout จะอ่านรอบถัดไป (${nextRun().label})`, `Added. Scout reads it on its next run (${nextRun().label})`)); reload(); }} />
  );

  const noEventsYet = watched.length === 0
    ? tr("เพิ่มเว็บก่อน แล้ว event จะขึ้นที่นี่", "Add a site first, then its events show up here")
    : tr(`ยังไม่มี event รอ Scout อ่านเว็บรอบถัดไป (${nextRun().label})`, `No events yet. Scout reads your sites on its next run (${nextRun().label}).`);

  return (
    <>
    {firstSite && <div className="hidden px-6 pt-4 lg:block">{firstSite}</div>}
    <DesktopHome events={events} query={query} setQuery={setQuery} newCount={deck.length}
      onSwipe={() => setSwipeTotal(deck.length)} onToggleSave={toggleSave} />
    {actionError && <div className="hidden px-6 lg:block"><ErrorBox message={actionError} /></div>}
    <div className="px-[18px] py-5 lg:hidden">
      <div className="flex items-center gap-2.5">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-card px-3.5">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="var(--muted)" strokeWidth="2" fill="none" /><path d="M12 12l4 4" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("ค้นหา event, โครงการ...", "Search events...")}
            aria-label={tr("ค้นหา event", "Search events")} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-dim" />
        </label>
        <Link href="/scout" aria-label={tr("คุยกับ Scout", "Chat with Scout")} className="anim-bob block h-[50px] w-[46px] shrink-0"><ScoutLogo face="smile" className="h-full w-full" /></Link>
        {/* Profile is one tap away from Home (before: Scout tab -> gear -> Settings -> edit) */}
        <Link href="/profile" aria-label={tr("โปรไฟล์ของฉัน", "My profile")} className="shrink-0 rounded-full ring-2 ring-line transition-transform active:scale-90">
          <Avatar name={me.name} src={me.avatar} size={44} />
        </Link>
      </div>

      {deck.length > 0 && (
        <button type="button" onClick={() => setSwipeTotal(deck.length)}
          className="relative mt-3.5 flex w-full items-center gap-3.5 overflow-hidden rounded-[18px] bg-primary px-4 py-3.5 text-start text-white transition-transform active:scale-[0.98]">
          <span aria-hidden="true" className="anim-shine absolute inset-0 bg-[linear-gradient(110deg,transparent_30%,rgb(255_255_255/25%)_50%,transparent_70%)]" />
          {/* 3 small cards fanning out = "a stack of cards to swipe" */}
          <span aria-hidden="true" className="relative h-12 w-16 shrink-0">
            {deck.slice(0, 3).map((e, i) => (
              <span key={e.id} className="anim-fan absolute top-1 h-11 w-[34px] overflow-hidden rounded-lg border-2 border-white"
                style={{ left: i * 14, "--r": `${(i - 1) * 14}deg`, animationDelay: `${i * 0.15}s` } as React.CSSProperties}>
                <EventPicture item={e} className="h-full w-full" />
              </span>
            ))}
          </span>
          <span className="relative">
            <b className="block text-[17px]">{tr(`${deck.length} event ใหม่`, `${deck.length} new event${deck.length === 1 ? "" : "s"}`)}</b>
            <em className="text-[13px] not-italic opacity-90">{tr("ปัดเลือกเร็วๆ แบบการ์ด", "Swipe through them as cards")}</em>
          </span>
          <span className="relative ms-auto shrink-0 rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-primary-deep">{tr("ปัดเลย", "Swipe")}</span>
        </button>
      )}

      <h2 className="mb-2 mt-[18px] flex items-baseline justify-between text-[15px] font-semibold">
        {tr("เว็บที่ติดตาม", "Watched sites")} <Link href="/settings#sites" className="text-[13px] font-medium text-link">{tr("+ เพิ่มเว็บ", "+ Add a site")}</Link>
      </h2>
      <div className="no-scrollbar -mx-[18px] flex gap-2 overflow-x-auto px-[18px]">
        {siteTiles(watched, events).map((s, i) => (
          <div key={s.key} className="w-[116px] shrink-0 overflow-hidden rounded-[14px] bg-card">
            <EventArt art={SITE_ART[i % SITE_ART.length]} className="h-[46px]" />
            <div className="px-2.5 pb-2 pt-1.5 text-[13px] font-semibold">
              <span className="block truncate">{s.name}</span>
              <small className="block text-xs font-normal text-muted">{s.count} {tr("เปิดรับ", "open")}</small>
            </div>
          </div>
        ))}
      </div>
      {firstSite}

      {/* Tabs. The blue line under the active tab slides (each tab is 1/3 wide). */}
      <div role="tablist" aria-label={tr("กรอง event", "Filter events")} className="relative mt-4 grid grid-cols-3 border-b border-line">
        {listTabs().map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} onClick={() => setTab(t.id)}
            className={`pb-2.5 text-sm transition-colors ${t.id === tab ? "font-semibold text-ink" : "text-muted"}`}>
            {t.label}
          </button>
        ))}
        <span aria-hidden="true" className="absolute -bottom-px left-0 h-0.5 w-1/3 bg-accent transition-transform duration-[350ms] ease-[cubic-bezier(.3,1.3,.5,1)]"
          style={{ transform: `translateX(${tabIndex * 100}%)` }} />
      </div>

      {actionError && <div className="mt-3"><ErrorBox message={actionError} /></div>}

      {/* key = tab: the list plays its "rise" animation again on another tab. Not on every letter you
          type in the search: that would throw away the whole list and draw it again each time. */}
      <div key={tab} className="mt-3 flex flex-col gap-2.5">
        {rows.map((e, i) => {
          const chip = rowChip(e);
          return (
            <Link key={e.id} href={`/events/${e.id}`} style={riseDelay(i)}
              className="anim-rise flex items-center gap-3 rounded-[18px] bg-card p-2 transition-transform active:scale-[0.97]">
              <EventPicture item={e} className="h-16 w-16 shrink-0 rounded-[14px]" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <strong className="truncate text-[15px] font-semibold">{e.event.name}</strong>
                <small className="truncate text-xs text-muted">{subline(e)}{e.lane ? tr(" · เก็บไว้แล้ว", " · Saved") : ""}</small>
              </span>
              <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${CHIP_TONE[chip.tone]}`}>{chip.text}</span>
            </Link>
          );
        })}
        {rows.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">
            {query ? tr("ไม่เจอ event ที่ค้นหา", "No events match your search") : events.length === 0 ? noEventsYet : tr("ไม่มี event ในแท็บนี้", "No events in this tab")}
          </p>
        )}
      </div>
      <p className="mb-1 mt-3.5 text-center text-xs text-dim">{tr("Scout เป็น AI อาจอ่านผิดได้ เช็กกับเว็บผู้จัดก่อนสมัคร", "Scout is an AI and can misread pages. Check the organizer's site before you apply.")}</p>

    </div>
      {swipeTotal !== null && (
        <SwipeMode deck={deck} total={swipeTotal} liked={liked} canUndo={history.length > 0}
          onDecide={decide} onUndo={undo} onClose={closeSwipe} />
      )}
      {toast}
    </>
  );
}
