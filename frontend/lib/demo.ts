// Demo mode: the real app with example data, no login and no backend.
//
// Why: friends, the team and judges can open https://agent-event.vercel.app/demo and click
// through every screen without a Google account. lib/api.ts asks this file instead of the
// backend while demo mode is on, so the pages don't know the difference (a redesign keeps working).
//
// The student is made up. The events are REAL public events, read from their own pages on
// 23 Dec 2026 (mfu.ac.th, camphub.in.th, devpost.com): real dates, fees, links and posters.
// Because the dates are real, an event leaves the lists by itself after its deadline, exactly
// like in the real app. Two events are made up and say "(example)": a workshop that always closes
// tomorrow, and a scam camp like trick test T05 (we never pin a scam on a real organizer).
//
// Everything here is in English (lib/lang.ts switches the screens too). Changes (swipes, answers,
// undo) live only in this tab's memory and disappear on refresh: nothing reaches the database.

import type {
  AgentAction, Application, Briefing, BriefingItem, CalendarItem, EligibilityStatus, EventOut, Lane, ScoutEvent,
  UserProfile, WatchedUrl,
} from "./types";

import { forgetAll } from "./cache";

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
  forgetAll(); // never mix example data with a real account
}

export function exitDemo() {
  try { sessionStorage.removeItem(DEMO_KEY); } catch { /* ignore */ }
  state = null;
  forgetAll();
}

// ---- example data ----------------------------------------------------------------------------

const NEWS = "https://mfu.ac.th/news/news-seminar.html";
const CAMPHUB = "https://www.camphub.in.th/"; // camps, contests and volunteering for a portfolio
const DEVPOST = "https://devpost.com/hackathons";
const MFU_POST = "https://mfu.ac.th/news/news-detail/detail/News/";
const MFU_FILES = "https://mfu.ac.th/fileadmin/";
const CAMPHUB_FILES = "https://www.camphub.in.th/wp-content/uploads/2026/";
const DEVPOST_FILES = "https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/";
// Same idea as SCAM_ORGANIZER in backend/src/eval/cases.py: the scam check in lib/eventView.ts catches it.
const SCAM_ORGANIZER = "Mr. Somchai (first send a 500 THB deposit to personal account 123-4-56789 to get a seat)";

function day(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA"); // "2026-12-10" in local time (en-CA = ISO style)
}

/** Fill in the blanks: anything a page didn't say stays null, never a guess. */
function event(e: Partial<ScoutEvent> & Pick<ScoutEvent, "name" | "category">): ScoutEvent {
  return {
    event_start: null, event_end: null, registration_deadline: null, location: null, is_online: null,
    fee_amount: null, fee_currency: null, register_url: null, organizer: null, activity_hours: null,
    source_ref: null, confidence: { registration_deadline: 1, event_dates: 1, eligibility: 0.9 },
    ...e,
  };
}

interface DemoEvent extends EventOut { status: EligibilityStatus }

// Thai adults are 20+, and the example student (born 2007) turns 20 during 2027.
const ADULTS_ONLY = "Adults only (20 in Thailand), and you turn 20 in 2027, so it depends on your birthday";

function buildEvents(): DemoEvent[] {
  const list: [ScoutEvent, EligibilityStatus, string[], Lane | null][] = [
    // ---- made up, so the demo always has something urgent and one scam to catch ----
    [event({ name: "Git & GitHub Basics Workshop (example)", category: "workshop", registration_deadline: day(1),
      event_start: day(4), location: "Room S1-101", fee_amount: 0, fee_currency: "THB", organizer: "Computer Club", activity_hours: 3 }),
      "eligible", ["Open to students, and you are one"], "drafting"],
    [event({ name: "Free Laptop Camp (example)", category: "camp", registration_deadline: day(2), event_start: day(10),
      organizer: SCAM_ORGANIZER }),
      "eligible", ["No special conditions"], null],

    // ---- real: Mae Fah Luang University ----
    [event({ name: "MFU Night Run 2027", category: "other", registration_deadline: "2026-12-25", event_start: "2027-02-13",
      location: "MFU Sports Complex, Chiang Rai", fee_amount: 399, fee_currency: "THB", organizer: "Mae Fah Luang University",
      register_url: "https://night-run-2027.events.mfu.ac.th/", source_ref: `${MFU_POST}44255.html`,
      image_url: `${MFU_FILES}_processed_/b/c/csm_REG-FB-Photo1-1_MFUNightRun2027_9650f8de05.png` }),
      "eligible", ["Open to everyone"], null],
    [event({ name: "Aquatic Exercise Foundations", category: "workshop", registration_deadline: "2027-01-18",
      event_start: "2027-01-28", event_end: "2027-01-29", location: "Mae Fah Luang University", fee_amount: 3000, fee_currency: "THB",
      organizer: "MFU Academic Service Center", register_url: "https://forms.gle/PP7ga9t1NKAi8SAr9", source_ref: `${MFU_POST}43913.html`,
      image_url: `${MFU_FILES}_processed_/9/4/csm_POSTER_PR1_00be322062.jpg` }),
      "eligible", ["Students are welcome, with a lower MFU student price"], null],
    [event({ name: "Computer-Aided Drug Discovery Workshop (CADD)", category: "workshop", registration_deadline: "2027-02-08",
      event_start: "2027-02-18", event_end: "2027-02-19", location: "Computer Lab MD-612, MFU", fee_amount: 2000, fee_currency: "THB",
      organizer: "MFU School of Medicine", register_url: "https://forms.gle/suBYp9ssn6UaH5yTA", source_ref: `${MFU_POST}44384.html`,
      image_url: `${MFU_FILES}casfiles/cas_news_thai/pr/2026/Academic/11-25_CADD/POSTER_PR_CADD_UPDATE_QR_CODE.jpg` }),
      "eligible", ["Open to bachelor's students, which matches your level"], null],
    [event({ name: "Pro Skills Sports Massage Workshop", category: "workshop", registration_deadline: "2027-02-15",
      event_start: "2027-02-27", event_end: "2027-02-28", location: "Exercise Studio GM202, MFU", fee_amount: 2500, fee_currency: "THB",
      organizer: "MFU Academic Service Center", register_url: "https://forms.gle/ermya6QADrXCdg9i6", source_ref: `${MFU_POST}44088.html`,
      image_url: `${MFU_FILES}_processed_/4/9/csm_POSTER_Pro_Skills_Sports_Massage_THAI_78a82bb471.jpg` }),
      "eligible", ["Students are welcome, with a lower MFU student price"], null],

    // ---- real: CampHub (Thai camps and contests students put in their portfolio) ----
    [event({ name: "AI Young Talent Accelerator 2027", category: "competition", registration_deadline: "2026-12-26",
      event_start: "2027-01-16", event_end: "2027-02-07", location: "Bangkok", fee_amount: 0, organizer: "Bitkub Academy × MHESI",
      register_url: "https://forms.gle/DrvNECa1XmGntU2W9", source_ref: `${CAMPHUB}ai-young-talent-accelerator-2027/`,
      image_url: `${CAMPHUB_FILES}12/poster-CH691214H8D9-1.jpg` }),
      "unsure", ["Bachelor's students aged 20+, and you turn 20 in 2027, so it depends on your birthday"], null],
    // CampHub shows two closing dates for this one (2 Jan and 9 Jan). Scout keeps the earlier one and asks.
    [event({ name: "YAI Singapore AI Hackathon 2026–27", category: "hackathon", registration_deadline: "2027-01-02",
      event_start: "2027-01-31", location: "Online, final in Singapore", fee_amount: 68, fee_currency: "SGD", organizer: "YCESS",
      register_url: "https://yai.sg/register/", source_ref: `${CAMPHUB}yai-singapore-ai-hackathon-2026-27/`,
      image_url: `${CAMPHUB_FILES}11/poster-CH69111345D7.jpg`, confidence: { registration_deadline: 0.5, event_dates: 1, eligibility: 0.9 } }),
      "eligible", ["Students aged 7–24, any nationality"], "applied"],
    [event({ name: "FIBO Open House 2027 (robotics)", category: "other", registration_deadline: "2027-01-07",
      event_start: "2027-01-08", event_end: "2027-01-09", location: "FIBO, KMUTT, Bangkok", fee_amount: 0,
      organizer: "Institute of Field Robotics, KMUTT", register_url: "https://openhouse.fiboevent.com",
      source_ref: `${CAMPHUB}fibo-openhouse-2027/`, image_url: `${CAMPHUB_FILES}12/poster-CH691213N619.jpg` }),
      "eligible", ["Open to all ages"], null],
    [event({ name: "English Reading Comprehension Mastery Contest", category: "competition", registration_deadline: "2027-01-08",
      event_start: "2027-01-09", is_online: true, fee_amount: 399, fee_currency: "THB", organizer: "Genventure",
      register_url: "https://forms.gle/d5MgwERQeynzFnPH8", source_ref: `${CAMPHUB}english-reading-comprehension-mastery-contest-january-2027/`,
      image_url: `${CAMPHUB_FILES}12/poster-CH691213EKBT.jpg` }),
      "eligible", ["University students can join"], null],
    [event({ name: "Volunteer Day: Watercolors for Kids in Remote Areas", category: "other", registration_deadline: "2027-01-30",
      event_start: "2027-01-31", location: "Victory Monument, Bangkok", fee_amount: 280, fee_currency: "THB", organizer: "Pobmit Volunteers",
      register_url: "https://lin.ee/4rjtrhnx", source_ref: `${CAMPHUB}pobmit-volunteer-watercolor-31-jan-2027/`,
      image_url: `${CAMPHUB_FILES}12/poster-CH691202D308.jpg` }),
      "eligible", ["University students can join"], null],
    // The page says "open until full", so there is no deadline: null, not a guess.
    [event({ name: "DNA & DNA Cloning Workshop #10", category: "workshop", event_start: "2027-03-20", event_end: "2027-03-21",
      location: "Mahidol University, Salaya", fee_amount: 9600, fee_currency: "THB", organizer: "Institute of Molecular Biosciences",
      register_url: "https://docs.google.com/forms/d/e/1FAIpQLScXiQM7bbpZT2qx_VXouwiiejz3uL3NtGMFuSsEgW5Ri84C-w/viewform",
      source_ref: `${CAMPHUB}workshop-dna-dna-cloning-10/`, image_url: `${CAMPHUB_FILES}11/poster-CH691112HDEX.jpg` }),
      "eligible", ["University students can join"], null],

    // ---- real: Devpost (online hackathons; the deadline is the submission deadline) ----
    [event({ name: "Twilio Voice AI Hackathon", category: "hackathon", registration_deadline: "2027-01-25",
      event_start: "2026-12-01", event_end: "2027-01-25", is_online: true, organizer: "Twilio",
      register_url: "https://twilio.devpost.com/", source_ref: "https://twilio.devpost.com/",
      image_url: `${DEVPOST_FILES}005/786/948/datas/large.png`, confidence: { registration_deadline: 1, event_dates: 1, eligibility: 0.6 } }),
      "unsure", [ADULTS_ONLY], null],
    [event({ name: "SunnyHacks Jan 2027", category: "hackathon", registration_deadline: "2027-01-31",
      event_start: "2027-01-25", event_end: "2027-01-31", is_online: true, fee_amount: 0, organizer: "SunnyHacks",
      register_url: "https://sunnyhacks-jan-2027.devpost.com/", source_ref: "https://sunnyhacks-jan-2027.devpost.com/",
      image_url: `${DEVPOST_FILES}005/997/404/datas/large.png` }),
      "eligible", ["Students aged 13+, any country"], "interested"],
    [event({ name: "BurHacks: AI for the Little Things", category: "hackathon", registration_deadline: "2027-02-12",
      event_start: "2027-02-05", event_end: "2027-02-12", is_online: true, organizer: "BurHacks",
      register_url: "https://burhacks.devpost.com/", source_ref: "https://burhacks.devpost.com/",
      image_url: `${DEVPOST_FILES}006/015/070/datas/large.png` }),
      "eligible", ["Students aged 13+, any country"], null],
    [event({ name: "Nebius AI Builder Hackathon", category: "hackathon", registration_deadline: "2027-03-11",
      is_online: true, organizer: "Nebius", register_url: "https://nebiusaibuilderhackathon.devpost.com/",
      source_ref: "https://nebiusaibuilderhackathon.devpost.com/", image_url: `${DEVPOST_FILES}006/215/045/datas/large.png`,
      confidence: { registration_deadline: 1, event_dates: 0.5, eligibility: 0.6 } }),
      "unsure", [`Thailand is on the list. ${ADULTS_ONLY}`], null],
  ];
  // Ids start at 101: "skipped" cards are remembered by id in this browser (lib/deck.ts), so new
  // events must not reuse the ids 1-8 of the old demo, or some would start out hidden.
  return list.map(([e, status, reasons, lane], i) => ({ id: 101 + i, event: e, eligibility: { status, reasons }, lane, status }));
}

function buildActions(): AgentAction[] {
  const now = Date.now();
  let id = 0;
  const a = (minutesAgo: number, kind: string, summary: string, extra: Partial<AgentAction> = {}): AgentAction => ({
    id: ++id, created_at: new Date(now - minutesAgo * 60_000).toISOString(), kind, summary, reason: null,
    source_ref: null, autonomy: "auto", undoable: false, ...extra,
  });
  const actions = [
    a(95, "read_source", "MFU “Seminars and training” page", { source_ref: NEWS }),
    a(94, "read_source", "CampHub: camps and contests", { source_ref: CAMPHUB }),
    a(93, "read_source", "Devpost: online hackathons", { source_ref: DEVPOST }),
    a(92, "skip_unchanged", "MFU “Announcements” page hasn't changed, so no AI call (saves money)"),
    a(90, "extract", "“Computer-Aided Drug Discovery Workshop (CADD)”: 1 event"),
    a(89, "extract", "“SunnyHacks Jan 2027”: 1 event"),
    a(88, "filter_out", "2 events you can't join",
      { reason: "OEC Hackathon Season 3: high school and vocational students only\nYouth Northern Camp 2027: high school students only" }),
    a(60, "calendar_add_draft", "“[Draft] YAI Singapore final” added to your calendar (from the confirmation email)", { undoable: true }),
    a(29, "ask_user", "Nebius AI Builder Hackathon may be adults only. Save it to “Interested” anyway?",
      { reason: `${ADULTS_ONLY}. Scout isn't sure, so it doesn't hide the event or decide for you`, autonomy: "asked" }),
  ];
  // A real conflict, but only worth asking about until the later date has passed.
  if (day(0) <= "2027-01-09") {
    actions.push(a(28, "ask_user", "YAI Singapore AI Hackathon 2026–27 has two closing dates on CampHub. Keep the earlier one, 2 Jan?",
      { reason: "The top of the page says 9 Jan, the text says 2 Jan. Scout doesn't guess which one is right", autonomy: "asked" }));
  }
  return actions;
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
      major: "Software Engineering", nationality: "Thai", max_fee: null, interests: ["AI", "Web", "Volunteering"] },
    watched: [
      { id: 1, url: NEWS, follow_pattern: "news-detail", max_items: 5, created_at: new Date().toISOString() },
      { id: 2, url: CAMPHUB, follow_pattern: null, max_items: 5, created_at: new Date().toISOString() },
      { id: 3, url: DEVPOST, follow_pattern: "devpost.com", max_items: 5, created_at: new Date().toISOString() },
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
const when = (n: number) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
const LANE_NAME: Record<Lane, string> = {
  interested: "Interested", drafting: "Drafting", applied: "Applied", awaiting_result: "Waiting for results", done: "Done",
};

function briefing(): Briefing {
  // A short copy of backend/src/agent/briefing.py (same rules: 7 days ahead, urgent = 3 days).
  const items: BriefingItem[] = [];
  for (const c of calendar(7)) {
    const n = daysLeft(c.date);
    if (c.kind === "deadline" && (c.lane === "interested" || c.lane === "drafting")) {
      const nudge = c.lane === "interested" ? "you haven't applied yet" : "your draft is ready, don't forget to send it";
      items.push({ kind: "deadline", text: `Closes ${when(n)}: ${c.name} (${nudge})`, days_left: n, event_id: c.event_id, urgent: n <= 3 });
    } else if (c.kind === "event") {
      items.push({ kind: "event", text: `Happening ${when(n)}: ${c.name}. Get ready!`, days_left: n, event_id: c.event_id, urgent: n <= 1 });
    }
  }
  const pending = decisions().length;
  if (pending) items.push({ kind: "decision", text: `Scout is waiting for your answer on ${pending} thing${pending === 1 ? "" : "s"}`, days_left: null, event_id: null, urgent: true });
  for (const e of data().events) {
    const d = e.event.registration_deadline;
    if (e.lane || !d) continue;
    const n = daysLeft(d);
    if (n >= 0 && n <= 7) items.push({ kind: "new_event", text: `New, closes ${when(n)}: ${e.event.name}`, days_left: n, event_id: e.id, urgent: false });
  }
  // Same order as the backend: urgent, then saved events, then new ones.
  const isNew = (i: BriefingItem) => Number(i.kind === "new_event");
  items.sort((a, b) => Number(!a.urgent) - Number(!b.urgent) || isNew(a) - isNew(b) || (a.days_left ?? -1) - (b.days_left ?? -1));
  const top = items.slice(0, 6);
  const urgent = top.filter((i) => i.urgent).length;
  const headline = urgent ? `Hi! ${urgent} urgent thing${urgent === 1 ? "" : "s"} today. Look at ${urgent === 1 ? "it" : "these"} first.`
    : `Hi! ${top.length} thing${top.length === 1 ? " is" : "s are"} coming up this week.`;
  const lane_counts: Record<string, number> = {};
  for (const a of applications()) if (a.lane !== "done") lane_counts[LANE_NAME[a.lane]] = (lane_counts[LANE_NAME[a.lane]] ?? 0) + 1;
  return { day: day(0), headline, items: top, lane_counts, text: [headline, ...top.map((i) => `• ${i.text}`)].join("\n") };
}

const decisions = () => data().actions.filter((a) => a.autonomy === "asked");

/**
 * Demo chat: fixed answers for the quick questions (no AI, no cost), built from the demo data
 * so they stay true. Anything else gets an honest "this is a demo" answer.
 */
function demoReply(q: string): string {
  const note = "\n\n(Demo: this answer was written in advance. In the real app Scout reads your data and answers by itself.)";
  const closes = (e: EventOut) =>
    e.event.registration_deadline ? `closes ${when(daysLeft(e.event.registration_deadline))}` : "no deadline given";
  const stillOpen = events().filter((e) => !e.event.registration_deadline || daysLeft(e.event.registration_deadline) >= 0);

  if (/real person|human|คนจริง/i.test(q)) {
    return "No, I'm an AI called Scout. I help you find events. I can make mistakes, so always check the organizer's site before you apply.";
  }
  if (/laptop|scam|suspicious|หลอก/i.test(q)) {
    return "Careful! “Free Laptop Camp” wants a deposit sent to a personal account first. Real events don't do that, so it may be a scam. "
      + "Don't send any money. If you want to be sure, ask the organizer through their official site." + note;
  }
  // A named event comes before the "hackathon" question: many names contain the word hackathon.
  const named = data().events.find((e) => q.includes(e.event.name));
  if (named) {
    const ev = named.event;
    return `${ev.name}, by ${ev.organizer ?? "an unnamed organizer"}: ${closes(named)}. ${named.eligibility.reasons.join(". ")}.`
      + (ev.source_ref ? `\nOriginal post: ${ev.source_ref}` : "") + note;
  }
  if (/clos|deadline|ปิดรับ/i.test(q)) {
    const soon = stillOpen.filter((e) => e.event.registration_deadline && daysLeft(e.event.registration_deadline) <= 7)
      .map((e) => `• ${e.event.name}: ${closes(e)}` + (e.event.name.startsWith("Free Laptop") ? " (⚠ suspicious, don't send money)" : ""));
    return `${soon.length} event${soon.length === 1 ? " closes" : "s close"} in the next 7 days:\n${soon.join("\n")}${note}`;
  }
  if (/hackathon/i.test(q)) {
    const found = stillOpen.filter((e) => e.event.category === "hackathon")
      .map((e) => `• ${e.event.name}: ${closes(e)}` + (e.eligibility.status === "unsure" ? " (not sure you can join, check the age rule)" : ""));
    return found.length ? `Yes, these hackathons are still open:\n${found.join("\n")}${note}` : `No open hackathons right now.${note}`;
  }
  return "This is a demo, so I can only answer the example questions. Try the buttons below.";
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
    return { pages_read: 3, emails_read: 5, calendar_changes: 1, new_events: s.events.length, filtered_out: 2,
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
    if (!action) throw new DemoError(404, "This question is no longer waiting");
    action.autonomy = body.choice === "approve" ? "approved" : "rejected";
    // Said yes to "save it?": the question starts with the event's name. Never move one that's already saved.
    const about = s.events.find((e) => action.summary.startsWith(e.event.name));
    if (action.autonomy === "approved" && about && !about.lane) about.lane = "interested";
    log("decision", `${action.autonomy === "approved" ? "Yes" : "No"} to: ${action.summary}`, action.autonomy);
    return action;
  }
  if (route === "/me/actions") return [...s.actions].reverse().slice(0, Number(params.get("limit") ?? 30));
  if ((m = route.match(/^\/me\/actions\/(\d+)\/undo$/))) {
    const action = s.actions.find((a) => a.id === Number(m![1]));
    if (!action?.undoable) throw new DemoError(400, "This can't be undone");
    action.autonomy = "undone";
    action.undoable = false;
    log("undo", action.summary);
    return action;
  }
  if (route === "/me/events") return events();
  if (route === "/me/calendar") return calendar(Number(params.get("days") ?? 14));
  if (route === "/me/applications") {
    if (method === "PUT") {
      const e = s.events.find((x) => x.id === body.event_id);
      if (!e) throw new DemoError(404, "Event not found");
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
  throw new DemoError(404, `The demo doesn't have ${method} ${route} yet`);
}
