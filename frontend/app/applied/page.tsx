"use client";
// สมัครไว้: the application board. Lanes go left to right; one button moves a card on.

import NeedsLogin from "@/components/NeedsLogin";
import { Button, Card, Empty, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { LANES } from "@/lib/format";
import type { Application } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";

export default function Applied() {
  const { data, error, needsLogin, reload } = useLoad(api.applications);

  if (needsLogin) return <NeedsLogin />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <p className="text-muted">กำลังโหลด…</p>;

  const moveNext = async (a: Application) => {
    const i = LANES.findIndex((l) => l.id === a.lane);
    const next = LANES[i + 1];
    if (!next) return;
    await api.setLane(a.event_id, next.id);
    await reload();
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="px-1 text-2xl font-bold">ใบสมัครของฉัน</h1>
      {data.length === 0 && <Empty>ยังไม่มี กด “สนใจ” ในหน้าค้นพบ แล้วงานจะมาอยู่ที่นี่</Empty>}
      {/* Phone: lanes stack. Desktop: side by side, scroll sideways if needed. */}
      <div className="flex flex-col gap-3 md:grid md:grid-cols-5 md:overflow-x-auto">
        {LANES.map((lane) => {
          const cards = data.filter((a) => a.lane === lane.id);
          return (
            <section key={lane.id} aria-label={lane.label} className="flex min-w-0 flex-col gap-2">
              <h2 className="px-1 text-sm font-bold">
                {lane.label} <span className="text-muted">({cards.length})</span>
              </h2>
              {cards.map((a) => (
                <Card key={a.id} className="flex flex-col gap-2 p-3">
                  <h3 className="text-[13px] font-bold">{a.event_name}</h3>
                  {lane.id !== "done" && (
                    <Button variant="ghost" onClick={() => moveNext(a)}>ย้ายไปขั้นถัดไป</Button>
                  )}
                </Card>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
