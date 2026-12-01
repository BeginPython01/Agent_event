// Scout's morning summary card: the "caring mom" part of Scout.
// It only shows things coming up in the next 7 days, most urgent first.
// The words come from the backend (plain code, not AI), so the dates are always right.

import Link from "next/link";
import { Card } from "@/components/ui";
import type { Briefing } from "@/lib/types";

export default function BriefingCard({ briefing }: { briefing: Briefing }) {
  // The page title already says "อรุณสวัสดิ์", so don't say it twice.
  const headline = briefing.headline.replace(/^อรุณสวัสดิ์\s*/, "");
  const lanes = Object.entries(briefing.lane_counts);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <h2 className="flex-1 text-base font-bold">สรุปเช้านี้จาก Scout</h2>
        <Link href="/applied" className="text-xs font-bold text-link">ดูบอร์ด</Link>
      </div>
      <p className="text-[15px] font-semibold">{headline}</p>

      {briefing.items.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {briefing.items.map((item, i) => (
            <li
              key={`${item.kind}-${item.event_id ?? i}`}
              className={`rounded-[10px] px-2.5 py-2 text-[13px] font-semibold ${
                item.urgent ? "bg-coral-bg text-coral" : "bg-reason-bg"
              }`}
            >
              {item.urgent ? "⏰ " : ""}
              {item.text}
            </li>
          ))}
        </ul>
      )}

      {lanes.length > 0 && (
        <p className="text-xs text-muted">ตอนนี้: {lanes.map(([lane, n]) => `${lane} ${n}`).join(" · ")}</p>
      )}
      <p className="text-[11px] text-muted">Scout เป็น AI สรุปจากข้อมูลที่มี เช็กกับผู้จัดก่อนตัดสินใจนะ</p>
    </Card>
  );
}
