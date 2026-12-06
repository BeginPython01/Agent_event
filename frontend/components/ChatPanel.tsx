"use client";
// "สั่ง Scout" chat box: ask in words, Scout answers from your own data.
//
// Why the conversation lives only in React state: nothing you type is saved on the
// server. Each send posts the last few messages, and a page refresh starts fresh.
// If plain code on the server blocked a message (a password, for example), we keep it
// on screen but mark it `local`, so it (and Scout's warning) is never sent again.

import { useEffect, useRef, useState } from "react";
import { SparkIcon } from "@/components/Icons";
import { api, type ChatMessage } from "@/lib/api";

const EXAMPLES = ["มี hackathon ที่ปี 1 สมัครได้ไหม", "อะไรใกล้ปิดรับบ้าง", "วันนี้ Scout ทำอะไรไปบ้าง", "คุณเป็นคนจริงไหม"];
const HISTORY = 12; // messages sent each time: enough context, still cheap

type Shown = ChatMessage & { local?: boolean };

/** Show links in Scout's answers as real links. Plain text otherwise (no HTML from the model). */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-link underline">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function ChatPanel() {
  const [messages, setMessages] = useState<Shown[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const send = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    const next: Shown[] = [...messages, { role: "user", content: q }];
    setMessages(next);
    setText("");
    setBusy(true);
    setError(null);
    try {
      const toSend = next.filter((m) => !m.local).map(({ role, content }) => ({ role, content }));
      const res = await api.chat(toSend.slice(-HISTORY));
      if (res.guard === "secret") {
        // Blocked (password, ID number): keep it on screen only, never send it again.
        next[next.length - 1] = { ...next[next.length - 1], local: true };
        setMessages([...next, { role: "assistant", content: res.reply, local: true }]);
      } else {
        setMessages([...next, { role: "assistant", content: res.reply }]);
      }
    } catch (e) {
      setMessages(messages); // take the question back so the user can retry
      setText(q);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    }
  };

  // The home page's quick questions link here as /scout?ask=... : ask it once, right away.
  // Read from window.location (not useSearchParams) so the page needs no Suspense wrapper.
  // `asked` stops React's dev double-run from sending the question twice.
  const asked = useRef(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("ask");
    if (q && !asked.current) {
      asked.current = true;
      window.history.replaceState(null, "", window.location.pathname); // a refresh won't ask again
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section aria-label="คุยกับ Scout" className="flex flex-col gap-2">
      {messages.length > 0 && (
        <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto rounded-2xl border border-line bg-card p-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[14px] leading-relaxed ${
                m.role === "user" ? "self-end bg-primary text-primary-ink" : "self-start bg-reason-bg"
              }`}
            >
              {m.role === "assistant" ? <Linkified text={m.content} /> : m.content}
            </div>
          ))}
          {busy && <div className="self-start rounded-2xl bg-reason-bg px-3 py-2 text-[14px] text-muted">Scout กำลังดู…</div>}
          <div ref={endRef} />
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault(); // stop the page from reloading
          send(text);
        }}
        className="flex items-center gap-2 rounded-2xl border border-line bg-card px-4 py-2 focus-within:border-primary"
      >
        <span className="text-primary"><SparkIcon /></span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          placeholder="ถาม Scout… เช่น มีค่ายอะไรช่วงปิดเทอมบ้าง"
          aria-label="ถาม Scout"
          className="min-h-[40px] min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="min-h-[36px] rounded-full bg-primary px-4 text-sm font-bold text-primary-ink disabled:bg-inner disabled:text-muted"
        >
          ส่ง
        </button>
      </form>

      {messages.length === 0 ? (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="min-h-[32px] rounded-full border border-line px-3 text-xs font-semibold text-muted hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={() => setMessages([])} className="self-start text-xs font-semibold text-link">
          เริ่มคุยใหม่
        </button>
      )}
      {error && <p className="text-xs text-coral">{error}</p>}
      <p className="text-[11px] text-muted">Scout เป็น AI ไม่ใช่คน อาจผิดได้ เช็กกับเว็บผู้จัดก่อนสมัคร · คุณเป็นคนตัดสินใจ</p>
    </section>
  );
}
