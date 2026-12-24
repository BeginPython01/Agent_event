"use client";
// Scout's page ("Clean" design, chat A): a real chat.
// Top: menu buttons + "Scout [AI]" -> Scout walking around -> chat bubbles -> quick chips
// -> message box -> "Scout is an AI and can make mistakes".
//
// Agent-first: before you type anything, Scout starts the chat itself with today's summary,
// ONE most urgent task card, and the questions it is waiting for you to answer.
// "What has Scout done?" shows Scout's timeline (with undo) right in the chat, from plain data.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NeedsLogin from "@/components/NeedsLogin";
import ScoutWalker from "@/components/ScoutWalker";
import { EventPicture } from "@/components/art/EventPicture";
import { burstFrom, useToast } from "@/components/Feedback";
import Waiting, { useSlow, wakingText } from "@/components/Waiting";
import { api } from "@/lib/api";
import { daysLeftText } from "@/lib/eventView";
import { actionName, shortTime } from "@/lib/format";
import { useChat } from "@/lib/useChat";
import type { BriefingItem } from "@/lib/types";
import { useLoad } from "@/lib/useLoad";
import { tr } from "@/lib/lang";

const quickQuestions = () => tr(
  ["อะไรใกล้ปิดรับบ้าง", "มี hackathon ที่ปี 1 สมัครได้ไหม", "คุณเป็นคนจริงไหม"],
  ["What closes soon?", "Any hackathons a first-year can join?", "Are you a real person?"],
);
const timelineQuestion = () => tr("Scout ทำอะไรไปบ้าง?", "What has Scout done?");

/** The one task to show: the most urgent deadline first, then anything urgent, then the first item. */
function topTask(items: BriefingItem[]): BriefingItem | null {
  return items.find((i) => i.urgent && i.kind === "deadline") ?? items.find((i) => i.urgent) ?? items[0] ?? null;
}

function Bubble({ from, children }: { from: "scout" | "me"; children: React.ReactNode }) {
  return (
    <div className={`anim-msg max-w-[84%] whitespace-pre-wrap rounded-[18px] px-3.5 py-2.5 text-[15px] leading-[1.45] ${
      from === "me" ? "self-end rounded-br-md bg-primary text-white" : "self-start rounded-bl-md bg-card"}`}>
      {children}
    </div>
  );
}

function Typing() {
  return (
    <div className="flex gap-1 self-start rounded-[18px] rounded-bl-md bg-card p-3.5" aria-label={tr("Scout กำลังพิมพ์", "Scout is typing")}>
      {[0, 0.15, 0.3].map((d) => <i key={d} className="anim-dot h-[7px] w-[7px] rounded-full bg-muted" style={{ animationDelay: `${d}s` }} />)}
    </div>
  );
}

/** Show links in Scout's answers as real links. Plain text otherwise (no HTML from the model). */
function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s)]+)/g).map((part, i) =>
        /^https?:\/\//.test(part)
          ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-link underline">{part}</a>
          : <span key={i}>{part}</span>)}
    </>
  );
}

export default function ScoutPage() {
  const { data, error, needsLogin, reload } = useLoad("briefing", "decisions", "events", "actions");
  const chat = useChat();
  const [text, setText] = useState("");
  const ready = data !== null;
  // 0 typing, 1 hello, 2 task card, 3 questions. Plays once: coming back to this tab shows it all at once.
  const [intro, setIntro] = useState(ready ? 3 : 0);
  const slow = useSlow(!ready && !error);
  const [taskDone, setTaskDone] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, showToast] = useToast();
  const end = useRef<HTMLDivElement>(null);

  // The intro: Scout "types", then each part pops in one after another.
  useEffect(() => {
    if (!ready) return;
    const timers = [750, 1500, 2200].map((ms, i) => setTimeout(() => setIntro((n) => Math.max(n, i + 1)), ms));
    return () => timers.forEach(clearTimeout);
  }, [ready]);

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [intro, chat.messages.length, chat.busy, showTimeline, taskDone]);

  if (needsLogin) return <NeedsLogin />;
  if (error && !data) return <Waiting error={error} onRetry={reload} />;

  const { briefing, decisions, events, actions: timeline } = data ?? { briefing: null, decisions: [], events: [], actions: [] };
  const task = briefing ? topTask(briefing.items) : null;
  const taskEvent = task?.event_id ? events.find((e) => e.id === task.event_id) : undefined;

  const run = async (id: number, call: () => Promise<unknown>, after?: () => void) => {
    setBusyId(id);
    setActionError(null);
    try {
      await call();
      after?.();
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  };

  const ask = (q: string) => {
    if (q === timelineQuestion()) { setShowTimeline(true); return; }
    chat.send(q);
  };

  const round = "flex h-11 w-11 items-center justify-center rounded-full bg-card";

  return (
    <div className="flex h-[calc(100dvh-96px-var(--banner,0px))] flex-col lg:h-[calc(100dvh-var(--banner,0px))]">
      <div className="flex items-center justify-between px-[18px] pb-1 pt-[18px]">
        <Link href="/settings#sites" aria-label={tr("ให้ Scout เฝ้าเว็บเพิ่ม", "Add a site for Scout to watch")} title={tr("ให้ Scout เฝ้าเว็บเพิ่ม", "Add a site for Scout to watch")} className={round}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h9" /></svg>
        </Link>
        <h1 className="flex items-center gap-2"><b className="text-xl">Scout</b><span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-on-color">AI</span></h1>
        <Link href="/settings" aria-label="Settings" className={round}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3" /><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.3 4.3l2.1 2.1M13.6 13.6l2.1 2.1M4.3 15.7l2.1-2.1M13.6 6.4l2.1-2.1" /></svg>
        </Link>
      </div>

      <ScoutWalker face={chat.face} />

      <div className="no-scrollbar flex-1 overflow-y-auto" aria-live="polite">
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          {intro === 0 && <Typing />}
          {slow && <Bubble from="scout">{wakingText()}</Bubble>}
          {intro >= 1 && briefing && <Bubble from="scout">{briefing.headline}</Bubble>}

          {/* ONE urgent task, as a card with a picture */}
          {intro >= 2 && task && (
            <div className={`anim-msg w-[84%] self-start overflow-hidden rounded-[18px] bg-card transition-opacity ${taskDone ? "opacity-45" : ""}`}>
              {taskEvent && <EventPicture item={taskEvent} className="h-[86px]" />}
              <div className="flex flex-col gap-2 px-3 py-2.5">
                <span className="flex items-center gap-2">
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${task.urgent ? "bg-coral-bg text-coral" : "bg-inner text-ink/80"}`}>
                    {task.days_left === 0 ? tr("วันนี้", "Today") : task.days_left === 1 ? tr("พรุ่งนี้", "Tomorrow") : task.days_left != null ? daysLeftText(task.days_left) : tr("งานถัดไป", "Next up")}
                  </span>
                  <small className="text-muted">{task.kind === "deadline" ? tr("ปิดรับสมัคร", "Applications close") : tr("เรื่องที่ควรดู", "Worth a look")}</small>
                </span>
                <b>{taskEvent?.event.name ?? task.text}</b>
                {task.event_id && (
                  <div className="flex gap-2">
                    <Link href={`/events/${task.event_id}`} className="flex h-[38px] flex-1 items-center justify-center rounded-[10px] bg-primary text-sm font-semibold text-white">{tr("เปิดดู", "Open")}</Link>
                    {task.kind === "deadline" && !taskDone && (
                      <button type="button" disabled={busyId === task.event_id}
                        onClick={(e) => { const el = e.currentTarget; run(task.event_id!, () => api.setLane(task.event_id!, "applied"), () => { burstFrom(el); setTaskDone(true); }); }}
                        className="h-[38px] rounded-[10px] bg-inner px-3.5 text-sm font-semibold">{tr("สมัครแล้ว", "I applied")}</button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          {intro >= 2 && briefing && !task && <Bubble from="scout">{tr("วันนี้ไม่มีงานด่วน สบายๆ ได้เลย", "Nothing urgent today. Take it easy.")}</Bubble>}
          {taskDone && <Bubble from="scout">{tr("เก่งมาก! ย้ายไปช่อง “สมัครแล้ว” ใน Saved ให้แล้ว", "Well done! I moved it to “Applied” in Saved.")}</Bubble>}

          {/* Questions Scout is waiting for you to answer (it never decides these alone) */}
          {intro >= 3 && decisions.length > 0 && (
            <>
              <Bubble from="scout">{tr(`มี ${decisions.length} เรื่องที่ผมไม่ตัดสินใจเอง ขอให้คุณเลือกนะ`, `${decisions.length === 1 ? "There is 1 thing" : `There are ${decisions.length} things`} I won't decide alone. Your call:`)}</Bubble>
              {decisions.map((d) => (
                <div key={d.id} className="anim-msg flex w-[84%] flex-col gap-2 self-start rounded-[18px] bg-card px-3 py-2.5">
                  <b className="text-[15px]">{d.summary}</b>
                  {d.reason && <small className="text-muted">{tr("ทำไมถาม", "Why I ask")}: {d.reason}</small>}
                  <div className="flex gap-2">
                    <button type="button" disabled={busyId === d.id} onClick={() => run(d.id, () => api.decide(d.id, "approve"), () => showToast(tr("ตกลงแล้ว", "Done")))}
                      className="h-[38px] flex-1 rounded-[10px] bg-primary text-sm font-semibold text-white disabled:opacity-50">{tr("ตกลง", "Yes")}</button>
                    <button type="button" disabled={busyId === d.id} onClick={() => run(d.id, () => api.decide(d.id, "reject"), () => showToast(tr("ข้ามแล้ว", "Skipped")))}
                      className="h-[38px] rounded-[10px] bg-inner px-3.5 text-sm font-semibold disabled:opacity-50">{tr("ข้าม", "Skip")}</button>
                  </div>
                </div>
              ))}
            </>
          )}

          {showTimeline && (
            <>
              <Bubble from="me">{timelineQuestion()}</Bubble>
              <div className="anim-msg flex w-[84%] flex-col gap-2 self-start rounded-[18px] rounded-bl-md bg-card px-3.5 py-2.5 text-sm">
                <b>{tr("ล่าสุดผมทำแบบนี้ (ไม่ได้ใช้ AI ตอบ ดึงจากบันทึกจริง)", "What I did lately (from my activity log, not written by AI)")}</b>
                {timeline.length === 0 && <span className="text-muted">{tr("ยังไม่มีอะไร", "Nothing yet")}</span>}
                {timeline.map((a) => (
                  <div key={a.id} className="flex items-start gap-2">
                    <span className="w-11 shrink-0 text-[11px] text-dim">{shortTime(a.created_at)}</span>
                    <span className="min-w-0 flex-1"><span className="text-muted">{actionName(a.kind)} · </span>{a.summary}
                      {a.autonomy === "undone" && <span className="text-dim"> {tr("(ย้อนแล้ว)", "(undone)")}</span>}</span>
                    {a.undoable && (
                      <button type="button" disabled={busyId === a.id} onClick={() => run(a.id, () => api.undo(a.id), () => showToast(tr("เลิกทำแล้ว", "Undone")))}
                        className="shrink-0 text-xs font-semibold text-link">{tr("เลิกทำ", "Undo")}</button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {chat.messages.map((m, i) => (
            <Bubble key={i} from={m.role === "user" ? "me" : "scout"}>
              {m.role === "assistant" ? <Linkified text={m.content} /> : m.content}
            </Bubble>
          ))}
          {chat.busy && <Typing />}
          {(chat.error || actionError) && <p className="text-xs text-coral">{chat.error ?? actionError}</p>}
          <div ref={end} />
        </div>
      </div>

      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
        {[...quickQuestions(), timelineQuestion()].map((q) => (
          <button key={q} type="button" onClick={() => ask(q)} disabled={chat.busy}
            className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-[13px] transition-colors active:bg-card">
            {q}
          </button>
        ))}
      </div>
      <form onSubmit={async (e) => { e.preventDefault(); const q = text; setText(""); if (!(await chat.send(q))) setText(q); }}
        className="mx-4 flex shrink-0 items-center gap-2 rounded-full bg-card py-1.5 pl-4 pr-1.5">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={tr("ถาม Scout...", "Ask Scout...")}
          aria-label={tr("พิมพ์ข้อความถึง Scout", "Message to Scout")} autoComplete="off" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-dim" />
        <button type="submit" disabled={chat.busy || !text.trim()} aria-label={tr("ส่ง", "Send")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary disabled:opacity-50">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 4l5 5-5 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
        </button>
      </form>
      <p className="my-1.5 shrink-0 text-center text-[11px] text-dim">Scout is an AI and can make mistakes. {tr("เช็กข้อมูลก่อนสมัครนะ", "Check before you apply.")}</p>
      {toast}
    </div>
  );
}
