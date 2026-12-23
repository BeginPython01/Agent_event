"use client";
// Settings card: add Scout as a LINE friend (always shown), then link the account so Scout
// can send the morning summary there.
// All the rules (codes, expiry, who gets messages) live in the backend; this card only shows
// the status and the code, so a UI redesign can't break the linking.

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { api } from "@/lib/api";
import { addFriendUrl } from "@/lib/line";
import type { LineCode, LineStatus } from "@/lib/types";
import { locale, tr } from "@/lib/lang";

const CHECK_EVERY_MS = 3000; // while a code is showing, ask the backend every 3 s if it got used

export default function LineCard() {
  const [status, setStatus] = useState<LineStatus | null>(null);
  const [code, setCode] = useState<LineCode | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () => api.lineStatus().then(setStatus).catch((e) => setError(String(e?.message ?? e))),
    [],
  );
  useEffect(() => { load(); }, [load]);

  // Auto-check: the student sends the code on their phone, and this card turns into
  // "linked ✓" by itself. Stops when linked, when the code expires, or when the card closes.
  useEffect(() => {
    if (!code || status?.linked) return;
    const expires = new Date(code.expires_at).getTime();
    const timer = setInterval(() => {
      if (Date.now() > expires) { clearInterval(timer); setCode(null); return; }
      load();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [code, status?.linked, load]);

  const run = async (call: () => Promise<unknown>) => {
    setError(null);
    try { await call(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  if (!status) return null;
  const time = code && new Date(code.expires_at).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" });
  const friendUrl = addFriendUrl(code?.add_friend_url ?? status.add_friend_url);

  return (
    <div className="flex flex-col gap-3 rounded-[18px] border border-[#06C755]/30 bg-card p-4">
      <div className="flex items-center gap-3">
        <LineBubble />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-base font-bold">{tr("Scout ใน LINE", "Scout on LINE")}</h2>
          <p className="text-[13px] leading-snug text-muted">{tr("สรุปตอนเช้า เฉพาะวันที่มีเรื่องใกล้ deadline", "A morning summary, only on days when a deadline is near")}</p>
        </div>
      </div>

      {/* Step 1, always here: add Scout as a friend. A plain link, so it opens the LINE app on a phone. */}
      <a href={friendUrl} target="_blank" rel="noopener noreferrer"
        className="flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] bg-[#06C755] text-[15px] font-bold text-white transition-transform active:scale-[0.97]">
        <span aria-hidden="true" className="text-lg leading-none">+</span> {tr("เพิ่มเพื่อน Scout ใน LINE", "Add Scout on LINE")}
      </a>

      {/* Step 2: link this account, so Scout knows which LINE chat is yours. */}
      {!status.available && <p className="text-[13px] text-muted">{tr("การเชื่อมบัญชียังไม่เปิดบน server นี้", "Linking isn't turned on for this server yet")}</p>}

      {status.available && status.linked && (
        <div className="flex min-h-[44px] items-center gap-2 border-t border-line pt-3">
          <span className="flex-1 text-sm font-semibold text-teal">{tr("✓ เชื่อมบัญชีแล้ว", "✓ Account linked")}</span>
          <button type="button" className="min-h-[40px] px-2 text-sm text-muted underline-offset-2 hover:underline"
            onClick={() => run(async () => { await api.lineUnlink(); setCode(null); await load(); })}>
            {tr("เลิกเชื่อม", "Unlink")}
          </button>
        </div>
      )}

      {status.available && !status.linked && !code && (
        <div className="flex items-center gap-3 border-t border-line pt-3">
          <p className="flex-1 text-[13px] leading-snug text-muted">{tr("เพิ่มเพื่อนแล้ว? เชื่อมบัญชีเพื่อเริ่มรับข้อความ", "Added Scout? Link your account to start getting messages")}</p>
          <Button variant="ghost" onClick={() => run(async () => setCode(await api.lineCode()))}>{tr("เชื่อมบัญชี", "Link account")}</Button>
        </div>
      )}

      {status.available && !status.linked && code && (
        <div className="flex flex-col items-center gap-2 rounded-[14px] bg-inner p-4 text-center">
          <p className="text-sm">{tr("ส่งรหัสนี้ในแชท Scout", "Send this code in Scout's LINE chat")}</p>
          <span className="font-mono text-3xl font-bold tracking-[0.3em]">{code.code}</span>
          {code.send_url && (
            <a href={code.send_url} target="_blank" rel="noopener noreferrer" className="min-h-[40px] py-2 text-sm font-bold text-link">
              {tr("เปิด LINE พร้อมรหัส", "Open LINE with the code")} ›
            </a>
          )}
          <p className="text-xs text-muted">{tr(`ใช้ได้ถึง ${time} น. ครั้งเดียว · ส่งแล้วหน้านี้จะขึ้น "เชื่อมบัญชีแล้ว" เอง`, `Works once, until ${time}. This page updates by itself after you send it.`)}</p>
        </div>
      )}

      {error && <p className="text-xs text-coral">{error}</p>}
    </div>
  );
}

/** A green chat bubble, the colour people know from LINE (our own drawing, not LINE's logo file). */
function LineBubble() {
  return (
    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#06C755]">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
        <path d="M12 3.5c-5 0-9 3.2-9 7.2 0 3.6 3.2 6.6 7.5 7.1.3.1.7.2.8.5.1.2 0 .6 0 .9l-.1.8c0 .2-.2.9.8.5s5.4-3.2 7.4-5.5c1.4-1.5 2-3 2-4.3 0-4-4-7.2-9-7.2Z" />
      </svg>
    </span>
  );
}
