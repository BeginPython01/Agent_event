"use client";
// Event detail (UI v3): full picture on top, big title, peach main button, 4 facts in a row.
// There is no "one event" API yet, so we load the user's feed and pick the event by id
// (the feed is small, and it already has eligibility worked out for this user).

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { ScoutOrb } from "@/components/Brand";
import { BackIcon, HeartIcon, LinkIcon, SparklesIcon } from "@/components/Icons";
import { Empty, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { artFor, deadlineDays, kicker, scoutWhy } from "@/lib/eventView";
import { CATEGORY_TH, thaiDate } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

const ELIGIBILITY_TH = { eligible: "สมัครได้", unsure: "ไม่แน่ใจ", not_eligible: "สมัครไม่ได้" };
const ELIGIBILITY_COLOR = { eligible: "text-teal", unsure: "text-ochre", not_eligible: "text-coral" };

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, error, needsLogin, reload } = useLoad(api.events);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;

  const item = data.find((e) => e.id === Number(id));
  if (!item) return <Empty>ไม่เจอกิจกรรมนี้ อาจถูกลบไปแล้ว <Link href="/" className="font-semibold text-link">กลับหน้าแรก</Link></Empty>;

  const ev = item.event;
  const art = artFor(item);
  const left = deadlineDays(item);
  const onBoard = item.lane !== null;

  const toggleBoard = async () => {
    setBusy(true);
    setActionError(null);
    try {
      if (onBoard) await api.removeFromBoard(item.id);
      else await api.setLane(item.id, "interested");
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // Facts row. A value the page didn't give stays "ไม่ระบุ": we never fill in a guess.
  const facts = [
    { label: "สิทธิ์", value: ELIGIBILITY_TH[item.eligibility.status], tone: ELIGIBILITY_COLOR[item.eligibility.status] },
    { label: "วันงาน", value: thaiDate(ev.event_start), tone: "" },
    { label: "ปิดรับ", value: ev.registration_deadline ? thaiDate(ev.registration_deadline) : "ไม่ระบุ", tone: left !== null && left <= 3 ? "text-coral" : "" },
    {
      label: ev.activity_hours ? "ชั่วโมง" : "ค่าสมัคร",
      value: ev.activity_hours ? `${ev.activity_hours} ชม.` : ev.fee_amount === 0 ? "ฟรี" : ev.fee_amount ? `${ev.fee_amount} ${ev.fee_currency ?? ""}` : "ไม่ระบุ",
      tone: "",
    },
  ];
  const pill = "flex min-h-[50px] shrink-0 items-center gap-2 rounded-[18px] px-5 font-semibold transition-transform duration-300 active:scale-[0.98] disabled:opacity-50";

  return (
    <article className="mx-auto flex max-w-md flex-col">
      {/* Picture with the back / board buttons on top of it */}
      <div className="relative -mx-4 -mt-4 h-[46dvh] max-h-[440px] min-h-[300px] overflow-hidden md:mx-0 md:rounded-[36px]" style={{ background: art.bg }}>
        <span aria-hidden="true" className="anim-drift absolute left-[12%] top-[22%] h-40 w-40 rounded-full shadow-[0_40px_60px_rgb(0_0_0/50%)]" style={{ background: art.sphere }} />
        <span aria-hidden="true" className="anim-drift absolute right-[9%] top-[40%] h-28 w-28 rotate-[18deg] rounded-[32px] shadow-[0_30px_50px_rgb(0_0_0/45%)] [animation-delay:-3s]" style={{ background: art.cube }} />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent to-black" />
        <Link href="/" aria-label="กลับไปหน้าปัด" className="absolute left-3 top-3 flex h-12 w-12 items-center justify-center rounded-2xl text-white">
          <BackIcon />
        </Link>
        <button type="button" onClick={toggleBoard} disabled={busy} aria-pressed={onBoard}
          aria-label={onBoard ? "เอาออกจากที่สนใจ" : "เก็บไว้ในที่สนใจ"}
          className={`absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[rgb(40_32_24/60%)] ${onBoard ? "text-teal" : "text-white"}`}>
          <HeartIcon filled={onBoard} />
        </button>
      </div>

      <div className="relative -mt-24 flex flex-col gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-primary">— {kicker(item)}</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight text-balance">{ev.name}</h1>
          <p className="mt-2 text-sm text-[#d8d2ca]">
            {CATEGORY_TH[ev.category] ?? ev.category}
            {ev.organizer ? ` · ${ev.organizer}` : ""}
            {" · "}
            {ev.is_online ? "ออนไลน์" : ev.location ?? "ไม่ระบุสถานที่"}
          </p>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          {ev.register_url ? (
            <a href={ev.register_url} target="_blank" rel="noopener noreferrer" className={`${pill} bg-primary text-primary-ink`}>
              <LinkIcon size={18} /> สมัคร
            </a>
          ) : (
            <span className={`${pill} bg-inner text-muted`}>ไม่มีลิงก์สมัคร</span>
          )}
          <button type="button" onClick={toggleBoard} disabled={busy} className={`${pill} border border-line bg-inner`}>
            {onBoard ? "✓ อยู่ในที่สนใจ" : "+ สนใจ"}
          </button>
          <Link href={`/scout?ask=${encodeURIComponent(`เล่าเรื่อง "${ev.name}" ให้ฟังหน่อย`)}`} className={`${pill} border border-line bg-inner`}>
            <span className="text-primary"><SparklesIcon size={16} /></span> ถาม Scout
          </Link>
        </div>

        {actionError && <ErrorBox message={actionError} />}

        <p className="flex items-start gap-2 text-sm leading-relaxed text-[#d8d2ca]">
          <ScoutOrb size={26} />
          <span>{scoutWhy(item)}</span>
        </p>

        <div className="h-px bg-line" />
        <dl className="grid grid-cols-4 gap-2">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs text-muted">{f.label}</dt>
              <dd className={`text-sm font-semibold ${f.tone}`}>{f.value}</dd>
            </div>
          ))}
        </dl>

        <p className="text-xs text-muted">
          Scout เป็น AI อาจอ่านผิดได้ ความมั่นใจเรื่องสิทธิ์ {Math.round(ev.confidence.eligibility * 100)}%
          {ev.source_ref?.startsWith("http") && (
            <> · <a href={ev.source_ref} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">ดูประกาศต้นฉบับ</a></>
          )}
        </p>
      </div>
    </article>
  );
}
