"use client";
// Scout home, following the "Agent หน้าหลัก" mockup:
// command bar -> 4 stat tiles -> "รอคุณตัดสินใจ" + this week (day by day) -> Scout's timeline.
// Agent-first idea: Scout tells you what it did, and asks only when it must.

import Link from "next/link";
import { useMemo, useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import { LinkIcon, SparkIcon } from "@/components/Icons";
import { Button, Card, Chip, Empty, ErrorBox, EligibilityChip } from "@/components/ui";
import { api } from "@/lib/api";
import { ACTION_TH, daysUntil, thaiDate, thaiTime } from "@/lib/format";
import type { AgentAction, CalendarItem } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "อรุณสวัสดิ์";
  if (h < 17) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}

// Example commands under the command bar. Today they fill the search box;
// in Phase 5 Scout will understand them as real commands.
const SUGGESTIONS = ["hackathon", "workshop", "ค่าย", "ออนไลน์"];

/** "YYYY-MM-DD" for a local date (toISOString would shift to UTC and can change the day). */
function isoDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The next 7 days, each with its items, so empty days can show "ว่าง". */
function weekDays(items: CalendarItem[]) {
  const start = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const iso = isoDay(d);
    return {
      iso,
      label: i === 0 ? "วันนี้" : d.toLocaleDateString("th-TH", { weekday: "short" }),
      items: items.filter((it) => it.date === iso),
    };
  });
}

/** Where an action came from: a web page link, or the email in Gmail. */
function sourceLink(ref: string | null): { href: string; label: string } | null {
  if (!ref) return null;
  if (ref.startsWith("http")) return { href: ref, label: "ดูหน้าเว็บ" };
  // email source_ref looks like "email:<user_id>:<gmail message id>"
  const parts = ref.split(":");
  if (parts[0] === "email" && parts[2]) {
    return { href: `https://mail.google.com/mail/u/0/#all/${parts[2]}`, label: "เปิดอีเมล" };
  }
  return null;
}

function StatTile({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <Card className="flex flex-col gap-1 p-3.5">
      <span className={`text-2xl font-bold ${tone}`}>{value}</span>
      <span className="text-xs leading-snug text-muted">{label}</span>
    </Card>
  );
}

export default function ScoutHome() {
  // Load everything together so the page appears in one go.
  const { data, error, needsLogin, reload } = useLoad(() =>
    Promise.all([api.report(), api.decisions(), api.calendar(7), api.actions(20), api.events()]),
  );
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Command bar = search over events for now. useMemo: only re-filter when the text or data changes.
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!data || !q) return [];
    return data[4]
      .filter(({ event }) =>
        [event.name, event.category, event.organizer, event.location, event.is_online ? "ออนไลน์ online" : ""]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 5);
  }, [query, data]);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;
  const [report, decisions, week, timeline] = data;

  // One helper for every button: disable while waiting, show errors, then refresh.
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
        <h1 className="text-2xl font-bold md:text-3xl">{greeting()}</h1>
        <p className="text-sm text-muted">
          ใน 24 ชม. ที่ผ่านมา Scout อ่าน {report.pages_read} หน้าเว็บ และ {report.emails_read} อีเมลให้แล้ว
        </p>
      </section>

      {/* Command bar */}
      <section className="flex flex-col gap-2">
        <label className="flex items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3 focus-within:border-teal">
          <span className="text-teal"><SparkIcon /></span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="สั่ง Scout… เช่น หา hackathon"
            aria-label="สั่ง Scout"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setQuery(s)}
              className="min-h-[32px] rounded-full border border-line px-3 text-xs font-semibold text-muted hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
        {query.trim() && (
          <Card className="flex flex-col gap-2">
            {matches.length === 0 && <p className="text-sm text-muted">ไม่เจอกิจกรรมที่ตรงกับ “{query}”</p>}
            {matches.map(({ id, event, eligibility }) => (
              <Link key={id} href="/discover" className="flex items-center gap-2 text-[13px]">
                <span className="flex-1 font-semibold">{event.name}</span>
                <span className="text-xs text-muted">ปิดรับ {thaiDate(event.registration_deadline)}</span>
                <EligibilityChip status={eligibility.status} />
              </Link>
            ))}
          </Card>
        )}
      </section>

      {/* 4 stat tiles: 2x2 on phone, 4 in a row on desktop */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile value={report.calendar_changes} label="อัปเดตปฏิทิน" tone="text-teal" />
        <StatTile value={report.new_events} label="กิจกรรมใหม่ที่สมัครได้" tone="text-link" />
        <StatTile value={decisions.length} label="รอคุณตัดสินใจ" tone="text-ochre" />
        <StatTile value={report.filtered_out} label="ตัดออก (สมัครไม่ได้)" tone="text-muted" />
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
          <div className="flex items-baseline gap-2 px-1">
            <h2 id="week" className="flex-1 text-base font-bold">สัปดาห์นี้</h2>
            <Link href="/calendar" className="text-xs font-bold text-link">ดูปฏิทิน</Link>
          </div>
          <Card className="flex flex-col gap-2">
            {weekDays(week).map((day) => (
              <div key={day.iso} className="flex items-start gap-3">
                <span className="w-16 shrink-0 pt-1.5 text-xs font-bold text-muted">
                  {day.label} {thaiDate(day.iso).split(" ")[0]}
                </span>
                <div className="flex flex-1 flex-col gap-1">
                  {day.items.length === 0 && <span className="py-1.5 text-[13px] text-muted">ว่าง</span>}
                  {day.items.map((item) => {
                    const soon = item.kind === "deadline" && daysUntil(item.date) <= 3;
                    return (
                      <span
                        key={`${item.event_id}-${item.kind}`}
                        className={`rounded-[10px] px-2.5 py-1.5 text-[13px] font-semibold ${soon ? "bg-coral-bg text-coral" : "bg-reason-bg"}`}
                      >
                        {item.kind === "deadline" ? `ปิดรับ: ${item.name}` : item.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>

      <section aria-labelledby="timeline" className="flex flex-col gap-3">
        <h2 id="timeline" className="px-1 text-base font-bold">Scout ทำอะไรไปบ้าง</h2>
        <Card className="flex flex-col divide-y divide-line p-0">
          {timeline.length === 0 && <p className="p-4 text-sm text-muted">ยังไม่มีอะไร ลองเพิ่มเว็บที่ติดตามในหน้าตั้งค่า</p>}
          {timeline.map((a: AgentAction) => {
            const src = sourceLink(a.source_ref);
            return (
              <div key={a.id} className="flex items-start gap-3 px-4 py-3">
                <span className="w-12 shrink-0 pt-0.5 text-[11px] text-muted">{thaiTime(a.created_at)}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold">
                    <span className="text-muted">{ACTION_TH[a.kind] ?? a.kind} · </span>
                    {a.summary}
                  </span>
                  {src && (
                    <a href={src.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[11px] font-semibold text-link">
                      <LinkIcon /> {src.label}
                    </a>
                  )}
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
            );
          })}
        </Card>
      </section>
    </div>
  );
}
