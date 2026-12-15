"use client";
// Event detail ("Clean" design): big picture on top, a sheet slides over it with the
// category chip, title, 3 facts, Scout's reason (with the mascot), and the buttons.
// Suspicious events show only Scout's warning, no "apply" button.
// There is no "one event" API yet, so we load the user's feed and pick the event by id.

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { ScoutLogo } from "@/components/art";
import { EventPicture } from "@/components/art/EventPicture";
import { burstFrom } from "@/components/Feedback";
import { EligibilityChip, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { categoryLabel, colorFor, facts, scamWarning, scoutWhy, subline } from "@/lib/eventView";
import { useLoad } from "@/lib/useLoad";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, needsLogin, reload } = useLoad(api.events);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const saveButton = useRef<HTMLButtonElement>(null);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <div className="p-5"><ErrorBox message={error} /></div>;
  if (!data) return <p className="p-5 text-muted">กำลังโหลด…</p>;

  const item = data.find((e) => e.id === Number(id));
  if (!item) return <p className="p-5 text-muted">ไม่เจอ event นี้ อาจถูกลบไปแล้ว <Link href="/" className="font-semibold text-link">กลับหน้า Home</Link></p>;

  const ev = item.event;
  const scam = scamWarning(item);
  const onBoard = item.lane !== null;
  // Back = the page you came from; opened from a shared link (no history) = Home.
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  const toggleSave = async () => {
    setBusy(true);
    setActionError(null);
    try {
      if (onBoard) await api.removeFromBoard(item.id);
      else {
        await api.setLane(item.id, "interested");
        burstFrom(saveButton.current);
      }
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const btn = "flex h-[50px] items-center justify-center rounded-[14px] px-5 font-semibold transition-transform active:scale-[0.96] disabled:opacity-50";

  return (
    <article className="flex flex-col">
      <div className="relative h-[300px] shrink-0">
        <EventPicture item={item} className="absolute inset-0" />
        <button type="button" onClick={back} aria-label="กลับ"
          className="absolute left-4 top-[18px] flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(21_23_31/60%)] text-white backdrop-blur-md">
          <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
        </button>
      </div>

      <div className="relative -mt-[26px] flex flex-col gap-3 rounded-t-[26px] bg-bg px-[18px] pb-8 pt-[22px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#15171F]" style={{ background: colorFor(item) }}>{categoryLabel(item)}</span>
          {!scam && <EligibilityChip status={item.eligibility.status} />}
        </div>
        <h1 className="text-[26px] font-semibold leading-tight">{ev.name}</h1>
        <p className="text-sm text-muted">{subline(item)}</p>

        {scam ? (
          <>
            <div className="flex items-center gap-2.5 rounded-2xl bg-brick-bg p-3">
              <ScoutLogo face="alarm" className="h-14 w-[52px]" />
              <p className="text-sm"><b className="text-brick">ระวัง!</b> {scam} Scout เลยไม่แนะนำ event นี้</p>
            </div>
            <button type="button" onClick={back} className={`${btn} bg-card`}>ปิดหน้านี้</button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              {facts(item).map((f) => (
                <div key={f.label} className="rounded-xl bg-inner px-2.5 py-1.5 text-[11px] text-muted">
                  {f.label}<b className="block truncate text-sm text-ink">{f.value}</b>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-card p-3">
              <ScoutLogo face={item.eligibility.status === "unsure" ? "unsure" : "grin"} className="h-14 w-[52px]" />
              <p className="text-sm"><b>ทำไม Scout แนะนำ:</b> {scoutWhy(item)}</p>
            </div>

            {actionError && <ErrorBox message={actionError} />}

            <div className="grid grid-cols-2 gap-2.5">
              {ev.register_url ? (
                <a href={ev.register_url} target="_blank" rel="noopener noreferrer" className={`${btn} bg-primary text-white`}>เปิดหน้าสมัคร</a>
              ) : (
                <span className={`${btn} bg-card text-muted`}>ไม่มีลิงก์สมัคร</span>
              )}
              <Link href={`/scout?ask=${encodeURIComponent(`เล่าเรื่อง "${ev.name}" ให้ฟังหน่อย`)}`} className={`${btn} bg-card`}>ถาม Scout</Link>
            </div>
            <button ref={saveButton} type="button" onClick={toggleSave} disabled={busy} aria-pressed={onBoard} className={`${btn} bg-card`}>
              {onBoard ? "✓ เก็บไว้ใน Saved แล้ว" : "เก็บไว้ใน Saved"}
            </button>
            {onBoard && <p className="text-center text-xs text-muted">เก็บแล้วจะขึ้นในหน้า Calendar ด้วย</p>}
          </>
        )}

        <p className="text-xs text-dim">
          Scout เป็น AI อาจอ่านผิดได้ · ความมั่นใจเรื่องสิทธิ์ {Math.round(ev.confidence.eligibility * 100)}%
          {ev.source_ref?.startsWith("http") && (
            <> · <a href={ev.source_ref} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">ดูประกาศต้นฉบับ</a></>
          )}
        </p>
      </div>
    </article>
  );
}
