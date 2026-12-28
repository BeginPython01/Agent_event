"use client";
// The chat with Scout, without any looks: what was said, sending, and Scout's mood.
// Moved out of the old ChatPanel so the chat screen can be redesigned freely.
//
// Why the conversation lives only in React state: nothing you type is saved on the
// server. Each send posts the last few messages, and a page refresh starts fresh.
// If plain code on the server blocked a message (a password, for example), we keep it
// on screen but mark it `local`, so it (and Scout's warning) is never sent again.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Face } from "@/components/art/svg";
import { api, type ChatMessage } from "./api";

const HISTORY = 12; // messages sent each time: enough context, still cheap
const MAX_CHARS = 2000; // the server refuses longer messages, so a long answer would break the next question

export type Shown = ChatMessage & { local?: boolean };

/** The mascot's face for an answer: warning words -> alarm, a question back -> unsure, else happy. */
export function faceFor(reply: string, guard: string | null): Face {
  if (guard === "secret" || /หลอก|scam|suspicious|ระวัง|มิจฉาชีพ|น่าสงสัย|อย่ากรอก/i.test(reply)) return "alarm";
  if (guard === "crisis") return "smile"; // calm, not alarmed, when someone is upset
  if (/ไม่แน่ใจ|not sure|ข้อมูลไม่พอ|[?？]\s*$/.test(reply)) return "unsure";
  return "grin";
}

export function useChat() {
  const [messages, setMessages] = useState<Shown[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [face, setFace] = useState<Face>("smile");
  const busyRef = useRef(false); // stops a double tap from sending twice
  const messagesRef = useRef<Shown[]>([]);
  messagesRef.current = messages;

  const send = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q || busyRef.current) return false;
    const before = messagesRef.current;
    const next: Shown[] = [...before, { role: "user", content: q }];
    setMessages(next);
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const toSend = next.filter((m) => !m.local).map(({ role, content }) => ({ role, content: content.slice(0, MAX_CHARS) }));
      const res = await api.chat(toSend.slice(-HISTORY));
      if (res.guard === "secret") {
        // Blocked (password, ID number): keep it on screen only, never send it again.
        next[next.length - 1] = { ...next[next.length - 1], local: true };
        setMessages([...next, { role: "assistant", content: res.reply, local: true }]);
      } else {
        setMessages([...next, { role: "assistant", content: res.reply }]);
      }
      setFace(faceFor(res.reply, res.guard));
      return true;
    } catch (e) {
      setMessages(before); // take the question back so the user can retry
      setError(e instanceof Error ? e.message : String(e));
      setFace("unsure");
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  // Other pages link here as /scout?ask=... : ask it once, right away.
  // Read from window.location (not useSearchParams) so the page needs no Suspense wrapper.
  const asked = useRef(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("ask");
    if (q && !asked.current) {
      asked.current = true;
      window.history.replaceState(null, "", window.location.pathname); // a refresh won't ask again
      send(q);
    }
  }, [send]);

  return { messages, busy, error, face, setFace, send, clear: () => setMessages([]) };
}
