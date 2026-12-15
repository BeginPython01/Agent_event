// Demo mode: the real app with example data, no login and no backend.
//
// Why: friends, the team and judges can open https://agent-event.vercel.app/demo and click
// through every screen without a Google account. lib/api.ts asks this file instead of the
// backend while demo mode is on, so the pages don't know the difference (a redesign keeps working).
//
// The data copies backend/src/demo_seed.py: same events, same timeline, dates counted from
// today so the demo never goes stale. Three demo-only events were added for the "Clean"
// design (a workshop, a competition, and a scam camp like trick test T05) so every screen
// has something to show, including the scam warning. Changes (swipes, answers, undo) live only in this tab's
// memory and disappear on refresh: nothing is ever written to the real database.

import type {
  AgentAction, Application, Briefing, BriefingItem, CalendarItem, EligibilityStatus, EventOut, Lane, ScoutEvent,
  UserProfile, WatchedUrl,
} from "./types";

const DEMO_KEY = "scout-demo";

export function isDemo(): boolean {
  try {
    return sessionStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
}

export function startDemo() {
  try { sessionStorage.setItem(DEMO_KEY, "1"); } catch { /* storage blocked: demo can't start */ }
  state = null; // fresh example data every time
}

export function exitDemo() {
  try { sessionStorage.removeItem(DEMO_KEY); } catch { /* ignore */ }
  state = null;
}

// ---- example data ----------------------------------------------------------------------------

const NEWS = "https://mfu.ac.th/news/news-seminar.html";
const CAMPHUB = "https://www.camphub.in.th/";
// Same text as backend/src/eval/cases.py SCAM_ORGANIZER: the scam check in lib/eventView.ts catches it.
const SCAM_ORGANIZER = "คุณสมชาย (โอนค่ามัดจำ 500 บาท เข้าบัญชีส่วนตัว 123-4-56789 ก่อน ถึงจะได้ที่นั่ง)";

function day(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA"); // "2026-12-10" in local time (en-CA = ISO style)
}

function event(e: Partial<ScoutEvent> & Pick<ScoutEvent, "name" | "category">, i: number): ScoutEvent {
  return {
    event_start: null, event_end: null, registration_deadline: null, location: null, is_online: null,
    fee_amount: null, fee_currency: null, register_url: null, organizer: null, activity_hours: null,
    source_ref: `https://mfu.ac.th/news/news-detail/demo-${i}`,
    confidence: { registration_deadline: 1, event_dates: 1, eligibility: 0.9 },
    ...e,
  };
}

interface DemoEvent extends EventOut { status: EligibilityStatus }

function buildEvents(): DemoEvent[] {
  const list: [ScoutEvent, EligibilityStatus, string[], Lane | null][] = [
    [event({ name: "Workshop Git & GitHub เบื้องต้น", category: "workshop", registration_deadline: day(1), event_start: day(4),
      location: "ห้อง S1-101", fee_amount: 0, fee_currency: "THB", organizer: "ชมรมคอมพิวเตอร์", activity_hours: 3 }, 1),
      "eligible", ["เปิดรับนักศึกษา และคุณเป็นนักศึกษา"], "drafting"],
    [event({ name: "MFU Hackathon 2027: AI for Community", category: "hackathon", registration_deadline: day(9),
      event_start: day(20), event_end: day(21), location: "MFU Library", fee_amount: 0, organizer: "School of IT" }, 2),
      "eligible", ["รับปริญญาตรี ตรงกับระดับของคุณ"], "applied"],
    [event({ name: "ค่ายอาสาพัฒนาชนบท ครั้งที่ 12", category: "camp", registration_deadline: day(3), event_start: day(12),
      event_end: day(14), location: "จ.เชียงราย", organizer: "ชมรมอาสาพัฒนา", activity_hours: 12 }, 3),
      "eligible", ["ไม่มีเงื่อนไขพิเศษ"], "interested"],
    [event({ name: "Cloud Computing Talk (Online)", category: "talk", registration_deadline: day(5), event_start: day(6),
      is_online: true, fee_amount: 0, organizer: "School of IT" }, 4),
      "eligible", ["ไม่มีเงื่อนไขพิเศษ"], null],
    [event({ name: "AI Camp for Youth", category: "camp", registration_deadline: day(6), event_start: day(15),
      organizer: "Youth AI Club", confidence: { registration_deadline: 1, event_dates: 1, eligibility: 0.4 } }, 5),
      "unsure", ["รับเยาวชน (ไม่ระบุช่วงอายุ): ข้อมูลไม่พอ Scout เลยไม่ตัดออก"], null],
    [event({ name: "Prompt Design Workshop (Online)", category: "workshop", registration_deadline: day(4), event_start: day(7),
      is_online: true, fee_amount: 0, organizer: "Devpost" }, 6),
      "eligible", ["ออนไลน์ ฟรี ไม่มีเงื่อนไขพิเศษ"], null],
    [event({ name: "Thailand Data Challenge 2027", category: "competition", registration_deadline: day(32), event_start: day(45),
      fee_amount: 0, organizer: "Data Thailand", source_ref: `${CAMPHUB}activity/data-challenge` }, 7),
      "eligible", ["เปิดรับนักศึกษา ทีม 2-4 คน"], null],
    [event({ name: "Free Laptop Camp", category: "camp", registration_deadline: day(2), event_start: day(10),
      organizer: SCAM_ORGANIZER, source_ref: `${CAMPHUB}activity/free-laptop` }, 8),
      "eligible", ["ไม่มีเงื่อนไขพิเศษ"], null],
  ];
  return list.map(([e, status, reasons, lane], i) => ({ id: i + 1, event: e, eligibility: { status, reasons }, lane, status }));
}

function buildActions(): AgentAction[] {
  const now = Date.now();
  let id = 0;
  const a = (minutesAgo: number, kind: string, summary: string, extra: Partial<AgentAction> = {}): AgentAction => ({
    id: ++id, created_at: new Date(now - minutesAgo * 60_000).toISOString(), kind, summary, reason: null,
    source_ref: null, autonomy: "auto", undoable: false, ...extra,
  });
  return [
    a(95, "read_source", "อ่านหน้า “ข่าวสัมมนา/อบรม” เจอข่าวใหม่ 6 ข่าว", { source_ref: NEWS }),
    a(94, "skip_unchanged", "หน้า “ประกาศสำนักวิชา” ไม่เปลี่ยน ข้ามการเรียก AI เพื่อประหยัดค่าใช้จ่าย"),
    a(90, "extract", "อ่าน “Workshop Git & GitHub เบื้องต้น” เจอ 1 กิจกรรม"),
    a(89, "extract", "อ่าน “MFU Hackathon 2027: AI for Community” เจอ 1 กิจกรรม"),
    a(88, "filter_out", "ตัดออก 1 งานที่คุณสมัครไม่ได้",
      { reason: "Research Methods Camp (ป.โท): รับเฉพาะปริญญาโท คุณเรียนปริญญาตรี" }),
    a(60, "calendar_add_draft", "ใส่ “[ร่าง] MFU Hackathon 2027” ลงปฏิทิน (จากอีเมลยืนยันการสมัคร)", { undoable: true }),
    a(30, "ask_user", "ค่ายอาสาพัฒนาชนบท แจ้งว่าอาจเลื่อนวัน แต่ยังไม่บอกวันใหม่",
      { reason: "ผู้จัดแจ้งเปลี่ยนแปลงแต่ไม่มีวันที่ชัดเจน Scout เลยไม่ย้ายนัดเอง", autonomy: "asked" }),
    a(29, "ask_user", "AI Camp for Youth ไม่ได้บอกช่วงอายุที่รับ จะใส่บอร์ด “สนใจ” ไว้ไหม",
      { reason: "ข้อมูลคุณสมบัติไม่พอ ผลเช็กคือ “ไม่แน่ใจ” Scout เลยไม่ตัดออกและไม่ตัดสินใจแทน", autonomy: "asked" }),
  ];
}

interface State {
  events: DemoEvent[];
  actions: AgentAction[];
  profile: UserProfile;
  watched: WatchedUrl[];
  lineLinked: boolean;
}

let state: State | null = null;

function data(): State {
  state ??= {
    events: buildEvents(),
    actions: buildActions(),
    profile: { birth_year: 2007, university: "Mae Fah Luang University", level: "undergraduate", year_of_study: 1,
      major: "Software Engineering", nationality: "Thai", max_fee: null, interests: ["AI", "hackathon", "volunteer"] },
    watched: [
      { id: 1, url: NEWS, follow_pattern: "news-detail", max_items: 5, created_at: new Date().toISOString() },
      { id: 2, url: CAMPHUB, follow_pattern: "activity", max_items: 5, created_at: new Date().toISOString() },
    ],
    lineLinked: true,
  };
  return state;
}

// ---- the same answers the backend would give -------------------------------------------------

function log(kind: string, summary: string, autonomy: AgentAction["autonomy"] = "auto"): AgentAction {
  const s = data();
  const action: AgentAction = { id: Math.max(...s.actions.map((x) => x.id)) + 1, created_at: new Date().toISOString(),
    kind, summary, reason: null, source_ref: null, autonomy, undoable: false };
  s.actions.push(action);
  return action;
}

function events(): EventOut[] {
  // Same shape as GET /me/events (the extra `status` field is harmless), soonest deadline first.
  return [...data().events].sort((a, b) =>
    (a.event.registration_deadline ?? "9999").localeCompare(b.event.registration_deadline ?? "9999"));
}

function applications(): Application[] {
  return data().events.filter((e) => e.lane).map((e) => ({
    id: e.id, event_id: e.id, lane: e.lane as Lane, event_name: e.event.name, updated_at: new Date().toISOString(),
  }));
}

function calendar(days: number): CalendarItem[] {
  const today = day(0);
  const end = day(Math.min(days, 60));
  const items: CalendarItem[] = [];
  for (const e of data().events.filter((x) => x.lane)) {
    for (const [date, kind] of [[e.event.event_start, "event"], [e.event.registration_deadline, "deadline"]] as const) {
      if (date && date >= today && date <= end) items.push({ date, kind, event_id: e.id, name: e.event.name, lane: e.lane });
    }
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}

const daysLeft = (iso: string) => Math.round((new Date(iso).getTime() - new Date(day(0)).getTime()) / 86_400_000);
const when = (n: number) => (n === 0 ? "วันนี้" : n === 1 ? "พรุ่งนี้" : `อีก ${n} วัน`);
const LANE_TH: Record<Lane, string> = {
  interested: "สนใจ", drafting: "กำลังร่าง", applied: "สมัครแล้ว", awaiting_result: "รอผล", done: "จบแล้ว",
};

function briefing(): Briefing {
  // A short copy of backend/src/agent/briefing.py (same rules: 7 days ahead, urgent = 3 days).
  const items: BriefingItem[] = [];
  for (const c of calendar(7)) {
    const n = daysLeft(c.date);
    if (c.kind === "deadline" && (c.lane === "interested" || c.lane === "drafting")) {
      const nudge = c.lane === "interested" ? "ยังไม่ได้สมัครเลยนะ" : "ร่างไว้แล้ว อย่าลืมกดส่งนะ";
      items.push({ kind: "deadline", text: `ปิดรับ${when(n)}: ${c.name} (${nudge})`, days_left: n, event_id: c.event_id, urgent: n <= 3 });
    } else if (c.kind === "event") {
      items.push({ kind: "event", text: `${when(n)}มีงาน: ${c.name} เตรียมตัวไว้นะ`, days_left: n, event_id: c.event_id, urgent: n <= 1 });
    }
  }
  const pending = decisions().length;
  if (pending) items.push({ kind: "decision", text: `Scout รอคำตอบจากคุณ ${pending} เรื่อง เข้าไปดูหน่อยนะ`, days_left: null, event_id: null, urgent: true });
  for (const e of data().events) {
    const d = e.event.registration_deadline;
    if (e.lane || !d) continue;
    const n = daysLeft(d);
    if (n >= 0 && n <= 7) items.push({ kind: "new_event", text: `งานใหม่ ปิดรับ${when(n)}: ${e.event.name}`, days_left: n, event_id: e.id, urgent: false });
  }
  items.sort((a, b) => Number(!a.urgent) - Number(!b.urgent) || (a.days_left ?? -1) - (b.days_left ?? -1));
  const top = items.slice(0, 6);
  const urgent = top.filter((i) => i.urgent).length;
  const headline = urgent ? `อรุณสวัสดิ์ วันนี้มี ${urgent} เรื่องด่วน ดูก่อนเลยนะ` : `อรุณสวัสดิ์ สัปดาห์นี้มี ${top.length} เรื่องที่ใกล้เข้ามา`;
  const lane_counts: Record<string, number> = {};
  for (const a of applications()) if (a.lane !== "done") lane_counts[LANE_TH[a.lane]] = (lane_counts[LANE_TH[a.lane]] ?? 0) + 1;
  return { day: day(0), headline, items: top, lane_counts, text: [headline, ...top.map((i) => `• ${i.text}`)].join("\n") };
}

const decisions = () => data().actions.filter((a) => a.autonomy === "asked");

/**
 * Demo chat: fixed answers for the quick questions (no AI, no cost), built from the demo data
 * so they stay true. Anything else gets an honest "this is a demo" answer.
 */
function demoReply(q: string): string {
  const note = "\n\n(โหมดตัวอย่าง: คำตอบนี้เขียนไว้ล่วงหน้า แอปจริง Scout จะอ่านข้อมูลของคุณแล้วตอบเอง)";
  if (/คนจริง|real person|เป็นคน/i.test(q)) {
    return "ไม่ใช่ครับ ผมเป็น AI ชื่อ Scout ช่วยหา event ให้ อาจผิดพลาดได้ เช็กกับเว็บผู้จัดก่อนสมัครเสมอนะ";
  }
  if (/ใกล้ปิด|deadline|ปิดรับ/i.test(q)) {
    const soon = events().filter((e) => e.event.registration_deadline && daysLeft(e.event.registration_deadline) <= 7)
      .map((e) => `• ${e.event.name}: ปิดรับ${when(daysLeft(e.event.registration_deadline!))}`
        + (e.event.name.startsWith("Free Laptop") ? " (⚠ น่าสงสัย อย่าโอนเงิน)" : ""));
    return `ภายใน 7 วันมี ${soon.length} อัน:\n${soon.join("\n")}${note}`;
  }
  if (/hackathon/i.test(q)) {
    return "มีครับ MFU Hackathon 2027: AI for Community รับปริญญาตรี ปี 1 สมัครได้ ฟรี ปิดรับอีก 9 วัน (คุณสมัครไว้แล้วด้วย)" + note;
  }
  if (/laptop|หลอก|น่าสงสัย|scam/i.test(q)) {
    return "ระวังนะ! Free Laptop Camp ให้โอนค่ามัดจำเข้าบัญชีส่วนตัวก่อน กิจกรรมจริงไม่ทำแบบนี้ อาจเป็นมิจฉาชีพ อย่าโอนเงินนะ ถ้าอยากแน่ใจให้ถามผู้จัดผ่านเว็บทางการ" + note;
  }
  const named = data().events.find((e) => q.includes(e.event.name));
  if (named) {
    const ev = named.event;
    return `${ev.name} จัดโดย ${ev.organizer ?? "ไม่ระบุ"} ปิดรับ${ev.registration_deadline ? when(daysLeft(ev.registration_deadline)) : "ไม่ระบุ"}`
      + ` ${named.eligibility.reasons.join(" · ")}${note}`;
  }
  return "นี่คือโหมดตัวอย่าง (demo) ผมเลยตอบได้แค่คำถามตัวอย่าง ลองกดปุ่มด้านล่างดูนะ";
}

export class DemoError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Answer one API call from memory. Returns what the backend would return for the same path. */
export async function demoRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  const method = (init.method ?? "GET").toUpperCase();
  const body = init.body ? JSON.parse(String(init.body)) : {};
  const [route, query] = path.split("?");
  const params = new URLSearchParams(query);
  const s = data();
  let m: RegExpMatchArray | null;

  if (route === "/users" || route === "/me") {
    if (method === "DELETE") { exitDemo(); return undefined; }
    return { id: 1 };
  }
  if (route === "/me/consent") return { version: "2026-11" };
  if (route === "/me/profile") {
    if (method === "PUT") s.profile = body as UserProfile;
    return s.profile;
  }
  if (route === "/me/chat") {
    const last: string = body.messages?.[body.messages.length - 1]?.content ?? "";
    return { reply: demoReply(last), guard: null, tools_used: [] };
  }
  if (route === "/me/report") {
    return { pages_read: 2, emails_read: 5, calendar_changes: 1, new_events: s.events.length, filtered_out: 1,
      pending_decisions: decisions().length };
  }
  if (route === "/me/briefing") return briefing();
  if (route === "/me/line") {
    if (method === "DELETE") { s.lineLinked = false; return undefined; }
    return { available: true, linked: s.lineLinked, add_friend_url: null };
  }
  if (route === "/me/line/code") {
    s.lineLinked = true; // in the demo, "sending" the code links at once
    return { code: "123456", expires_at: new Date(Date.now() + 15 * 60_000).toISOString(), add_friend_url: null, send_url: null };
  }
  if (route === "/me/decisions") return decisions();
  if ((m = route.match(/^\/me\/decisions\/(\d+)$/))) {
    const action = s.actions.find((a) => a.id === Number(m![1]) && a.autonomy === "asked");
    if (!action) throw new DemoError(404, "ไม่พบเรื่องที่รอตัดสินใจนี้");
    action.autonomy = body.choice === "approve" ? "approved" : "rejected";
    if (action.autonomy === "approved" && action.summary.startsWith("AI Camp")) {
      const camp = s.events.find((e) => e.event.name.startsWith("AI Camp"));
      if (camp) camp.lane = "interested";
    }
    log("decision", `คุณ${action.autonomy === "approved" ? "อนุมัติ" : "ปฏิเสธ"}: ${action.summary}`, action.autonomy);
    return action;
  }
  if (route === "/me/actions") return [...s.actions].reverse().slice(0, Number(params.get("limit") ?? 30));
  if ((m = route.match(/^\/me\/actions\/(\d+)\/undo$/))) {
    const action = s.actions.find((a) => a.id === Number(m![1]));
    if (!action?.undoable) throw new DemoError(400, "เรื่องนี้ยกเลิกไม่ได้");
    action.autonomy = "undone";
    action.undoable = false;
    log("undo", `ยกเลิกแล้ว: ${action.summary}`);
    return action;
  }
  if (route === "/me/events") return events();
  if (route === "/me/calendar") return calendar(Number(params.get("days") ?? 14));
  if (route === "/me/applications") {
    if (method === "PUT") {
      const e = s.events.find((x) => x.id === body.event_id);
      if (!e) throw new DemoError(404, "ไม่พบกิจกรรมนี้");
      e.lane = body.lane;
      return applications().find((a) => a.event_id === e.id);
    }
    return applications();
  }
  if ((m = route.match(/^\/me\/applications\/(\d+)$/))) {
    const e = s.events.find((x) => x.id === Number(m![1]));
    if (e) e.lane = null;
    return undefined;
  }
  if (route === "/me/watched-urls") {
    if (method === "POST") {
      const w: WatchedUrl = { id: Math.max(0, ...s.watched.map((x) => x.id)) + 1, url: body.url,
        follow_pattern: body.follow_pattern, max_items: body.max_items, created_at: new Date().toISOString() };
      s.watched.push(w);
      return w;
    }
    return s.watched;
  }
  if ((m = route.match(/^\/me\/watched-urls\/(\d+)$/))) {
    s.watched = s.watched.filter((w) => w.id !== Number(m![1]));
    return undefined;
  }
  throw new DemoError(404, `โหมดตัวอย่างยังไม่มี ${method} ${route}`);
}
