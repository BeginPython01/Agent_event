"use client";
// ค้นพบ: events Scout found that the user can (or might) join.

import { useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { Button, Card, Chip, Empty, EligibilityChip, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { CATEGORY_TH, daysUntil, thaiDate } from "@/lib/format";
import type { EventOut } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

type Filter = "all" | "eligible" | "unsure" | "interested";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "eligible", label: "สมัครได้" },
  { id: "unsure", label: "ไม่แน่ใจ" },
  { id: "interested", label: "สนใจแล้ว" },
];

export default function Discover() {
  const { data, error, needsLogin, reload } = useLoad(api.events);
  const [filter, setFilter] = useState<Filter>("all");
  const [hidden, setHidden] = useState<Set<number>>(new Set()); // "ข้าม" = hide for this visit
  const [actionError, setActionError] = useState<string | null>(null);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;

  const shown = data.filter((e) => {
    if (hidden.has(e.id)) return false;
    if (filter === "interested") return e.lane !== null;
    if (filter === "all") return true;
    return e.eligibility.status === filter;
  });

  const interested = async (e: EventOut) => {
    try {
      await api.setLane(e.id, "interested");
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="px-1 text-2xl font-bold">กิจกรรมสำหรับคุณ</h1>
      <div role="group" aria-label="กรอง" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-[40px] rounded-full border px-4 text-[13px] font-semibold ${
              filter === f.id ? "border-transparent bg-pick text-pick-ink" : "border-line bg-card"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {actionError && <ErrorBox message={actionError} />}
      {shown.length === 0 && <Empty>ยังไม่มีกิจกรรมในหมวดนี้</Empty>}

      <div className="grid gap-3 md:grid-cols-2">
        {shown.map((e) => {
          const ev = e.event;
          const left = ev.registration_deadline ? daysUntil(ev.registration_deadline) : null;
          const confidence = Math.round(ev.confidence.eligibility * 100);
          return (
            <Card key={e.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <Chip>{CATEGORY_TH[ev.category] ?? ev.category}</Chip>
                <EligibilityChip status={e.eligibility.status} />
                {left !== null && (
                  <Chip tone={left <= 7 ? "coral" : "plain"}>ปิดรับ {thaiDate(ev.registration_deadline)}{left <= 7 ? ` (อีก ${left} วัน)` : ""}</Chip>
                )}
              </div>
              <h2 className="text-base font-bold">{ev.name}</h2>
              <p className="text-[13px] text-muted">
                {ev.event_start ? `วันงาน ${thaiDate(ev.event_start)}` : "ไม่ระบุวันงาน"}
                {" · "}
                {ev.is_online ? "ออนไลน์" : ev.location ?? "ไม่ระบุสถานที่"}
                {" · "}
                {ev.fee_amount === 0 ? "ฟรี" : ev.fee_amount ? `${ev.fee_amount} ${ev.fee_currency ?? ""}` : "ไม่ระบุค่าสมัคร"}
              </p>
              <p className="rounded-[10px] bg-reason-bg px-2.5 py-2 text-xs text-reason-ink">
                {e.eligibility.status === "unsure" ? "ควรเช็กก่อน: " : "ทำไมแนะนำ: "}
                {e.eligibility.reasons.join(" · ")}
              </p>
              <p className="text-[11px] text-muted">ความมั่นใจของ AI {confidence}%</p>
              <div className="flex flex-wrap items-center gap-2">
                {e.lane ? (
                  <Chip tone="teal">อยู่ในบอร์ดแล้ว</Chip>
                ) : (
                  <>
                    <Button onClick={() => interested(e)}>สนใจ</Button>
                    <Button variant="ghost" onClick={() => setHidden(new Set(hidden).add(e.id))}>ข้าม</Button>
                  </>
                )}
                {ev.source_ref?.startsWith("http") && (
                  <a href={ev.source_ref} target="_blank" rel="noreferrer" className="ml-auto text-[13px] font-bold text-link">
                    ดูต้นฉบับ
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
