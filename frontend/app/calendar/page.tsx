"use client";
// Calendar tab: the next 30 days as an agenda, grouped by date.
// An agenda list (not a month grid) because it reads well on a phone and
// most days have 0-2 items. Data comes from the same /me/calendar endpoint as home.

import NeedsLogin from "@/components/NeedsLogin";
import { Card, Chip, Empty, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { LANES, daysUntil, thaiDate } from "@/lib/format";
import type { CalendarItem } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

/** Group items by date, keeping the order the backend gave (already sorted by date). */
function byDate(items: CalendarItem[]): [string, CalendarItem[]][] {
  const groups = new Map<string, CalendarItem[]>();
  for (const item of items) {
    groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
  }
  return [...groups.entries()];
}

function whenLabel(iso: string): string {
  const n = daysUntil(iso);
  if (n === 0) return "วันนี้";
  if (n === 1) return "พรุ่งนี้";
  return `อีก ${n} วัน`;
}

export default function CalendarPage() {
  const { data, error, needsLogin } = useLoad(() => api.calendar(30));

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-1 px-1">
        <h1 className="text-2xl font-bold">ปฏิทิน</h1>
        <p className="text-sm text-muted">30 วันข้างหน้า: วันงาน และวันปิดรับสมัครของกิจกรรมที่คุณสนใจ</p>
      </section>

      {data.length === 0 && <Empty>ยังไม่มีนัด กด “สนใจ” ในหน้าค้นพบเพื่อเพิ่มลงปฏิทิน</Empty>}

      {byDate(data).map(([date, items]) => (
        <section key={date} className="flex flex-col gap-2">
          <h2 className="flex items-baseline gap-2 px-1 text-sm font-bold">
            {thaiDate(date)}
            <span className="text-xs font-semibold text-muted">{whenLabel(date)}</span>
          </h2>
          <Card className="flex flex-col gap-2">
            {items.map((item) => {
              const soon = item.kind === "deadline" && daysUntil(item.date) <= 3;
              const lane = LANES.find((l) => l.id === item.lane)?.label;
              return (
                <div key={`${item.event_id}-${item.kind}`} className="flex items-center gap-2">
                  <Chip tone={item.kind === "deadline" ? (soon ? "coral" : "ochre") : "teal"}>
                    {item.kind === "deadline" ? "ปิดรับ" : "วันงาน"}
                  </Chip>
                  <span className="flex-1 text-[14px] font-semibold">{item.name}</span>
                  {lane && <span className="text-xs text-muted">{lane}</span>}
                </div>
              );
            })}
          </Card>
        </section>
      ))}
    </div>
  );
}
