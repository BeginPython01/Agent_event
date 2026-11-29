"use client";
// Scout home: "รายงานตัว" + "รอคุณตัดสินใจ" + this week + Scout's timeline.
// This is the agent-first idea: Scout tells you what it did, and asks only when it must.

import { useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { Button, Card, Chip, Empty, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { ACTION_TH, daysUntil, thaiDate, thaiTime } from "@/lib/format";
import type { AgentAction } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "อรุณสวัสดิ์";
  if (h < 17) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}

export default function ScoutHome() {
  // Load the four parts together so the page appears in one go.
  const { data, error, needsLogin, reload } = useLoad(() =>
    Promise.all([api.report(), api.decisions(), api.calendar(7), api.actions(20)]),
  );
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;
  const [report, decisions, week, timeline] = data;

  // One helper for both buttons: disable while waiting, show errors, then refresh.
  const run = async (id: number, call: () => Promise<unknown>) => {
    setBusy(id);
    setActionError(null);
    try {
      await call();
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-1.5 px-1">
        <h1 className="text-2xl font-bold md:text-3xl">
          {greeting()} ใน 24 ชม. ที่ผ่านมา Scout อ่าน {report.pages_read} หน้าเว็บ และ {report.emails_read} อีเมลให้แล้ว
        </h1>
        <p className="text-sm text-muted">
          อัปเดตปฏิทิน {report.calendar_changes} · เจอกิจกรรมใหม่ {report.new_events} · ตัดออก {report.filtered_out} งานที่สมัครไม่ได้
        </p>
      </section>

      {actionError && <ErrorBox message={actionError} />}

      <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="pending" className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2 px-1">
            <h2 id="pending" className="flex-1 text-base font-bold">รอคุณตัดสินใจ</h2>
            <span className="text-xs font-bold text-ochre">{decisions.length} เรื่อง</span>
          </div>
          {decisions.length === 0 && <Empty>ไม่มีเรื่องค้าง Scout จัดการเองได้หมด</Empty>}
          {decisions.map((d) => (
            <Card key={d.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[11px] text-muted">
                <Chip tone="ochre">{ACTION_TH[d.kind] ?? d.kind}</Chip>
                <span>{thaiTime(d.created_at)}</span>
              </div>
              <h3 className="text-[15px] font-bold">{d.summary}</h3>
              {d.reason && (
                <p className="rounded-[10px] bg-reason-bg px-2.5 py-2 text-xs text-reason-ink">ทำไม Scout ถาม: {d.reason}</p>
              )}
              <div className="flex gap-2">
                <Button disabled={busy === d.id} onClick={() => run(d.id, () => api.decide(d.id, "approve"))}>รับทราบ / ตกลง</Button>
                <Button variant="ghost" disabled={busy === d.id} onClick={() => run(d.id, () => api.decide(d.id, "reject"))}>ข้าม</Button>
              </div>
            </Card>
          ))}
        </section>

        <section aria-labelledby="week" className="flex flex-col gap-3">
          <h2 id="week" className="px-1 text-base font-bold">7 วันข้างหน้า</h2>
          <Card className="flex flex-col gap-2">
            {week.length === 0 && <p className="text-sm text-muted">ยังไม่มีนัด กด “สนใจ” ในหน้าค้นพบเพื่อเพิ่ม</p>}
            {week.map((item) => {
              const soon = item.kind === "deadline" && daysUntil(item.date) <= 3;
              return (
                <div key={`${item.event_id}-${item.kind}`} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 text-xs font-bold text-muted">{thaiDate(item.date)}</span>
                  <span className={`flex-1 rounded-[10px] px-2.5 py-1.5 text-[13px] font-semibold ${soon ? "bg-coral-bg text-coral" : "bg-reason-bg"}`}>
                    {item.kind === "deadline" ? `ปิดรับ: ${item.name}` : item.name}
                  </span>
                </div>
              );
            })}
          </Card>
        </section>
      </div>

      <section aria-labelledby="timeline" className="flex flex-col gap-3">
        <h2 id="timeline" className="px-1 text-base font-bold">Scout ทำอะไรไปบ้าง</h2>
        <Card className="flex flex-col divide-y divide-line p-0">
          {timeline.length === 0 && <p className="p-4 text-sm text-muted">ยังไม่มีอะไร ลองเพิ่มเว็บที่ติดตามในหน้าตั้งค่า</p>}
          {timeline.map((a: AgentAction) => (
            <div key={a.id} className="flex items-start gap-3 px-4 py-3">
              <span className="w-12 shrink-0 pt-0.5 text-[11px] text-muted">{thaiTime(a.created_at)}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[13px] font-semibold">
                  <span className="text-muted">{ACTION_TH[a.kind] ?? a.kind} · </span>
                  {a.summary}
                </span>
                {a.autonomy === "undone" && <span className="text-[11px] text-muted">ย้อนกลับแล้ว</span>}
              </div>
              {a.undoable && (
                <button
                  type="button"
                  disabled={busy === a.id}
                  onClick={() => run(a.id, () => api.undo(a.id))}
                  className="min-h-[36px] shrink-0 rounded-full px-3 text-[13px] font-bold text-link"
                >
                  เลิกทำ
                </button>
              )}
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
