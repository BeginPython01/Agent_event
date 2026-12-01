"use client";
// Settings card: link LINE so Scout can send the morning summary there.
// All the rules (codes, expiry, who gets messages) live in the backend; this card only shows
// the status and the code, so a UI redesign can't break the linking.

import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";
import type { LineCode, LineStatus } from "@/lib/types";

export default function LineCard() {
  const [status, setStatus] = useState<LineStatus | null>(null);
  const [code, setCode] = useState<LineCode | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => api.lineStatus().then(setStatus).catch((e) => setError(String(e?.message ?? e)));
  useEffect(() => { load(); }, []);

  const run = async (call: () => Promise<unknown>) => {
    setError(null);
    try { await call(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  if (!status) return null;
  const time = code && new Date(code.expires_at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-bold">LINE</h2>
        <p className="text-xs text-muted">Scout ส่งสรุปตอนเช้าทาง LINE เฉพาะวันที่มีเรื่องใกล้ deadline</p>
      </div>

      {!status.available && <p className="text-sm text-muted">ยังไม่เปิดใช้บน server นี้</p>}

      {status.available && status.linked && (
        <div className="flex items-center gap-2">
          <span className="flex-1 text-sm font-semibold text-teal">เชื่อมแล้ว ✓</span>
          <Button variant="ghost" onClick={() => run(async () => { await api.lineUnlink(); setCode(null); await load(); })}>
            เลิกเชื่อม
          </Button>
        </div>
      )}

      {status.available && !status.linked && !code && (
        <div><Button onClick={() => run(async () => setCode(await api.lineCode()))}>เชื่อม LINE</Button></div>
      )}

      {status.available && !status.linked && code && (
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
          <li>
            เพิ่ม Scout เป็นเพื่อนใน LINE
            {code.add_friend_url && (
              <> {" "}<a href={code.add_friend_url} target="_blank" rel="noopener noreferrer" className="font-bold text-link">เพิ่มเพื่อน</a></>
            )}
          </li>
          <li>
            ส่งรหัสนี้ในแชท Scout:{" "}
            <span className="rounded-lg bg-inner px-2 py-0.5 font-mono text-lg font-bold tracking-widest">{code.code}</span>
            <span className="block text-xs text-muted">ใช้ได้ถึง {time} น. ใช้ได้ครั้งเดียว</span>
          </li>
          <li>
            ส่งแล้วกด{" "}
            <button type="button" onClick={() => run(load)} className="font-bold text-link">เช็กอีกครั้ง</button>
          </li>
        </ol>
      )}

      {error && <p className="text-xs text-coral">{error}</p>}
    </Card>
  );
}
