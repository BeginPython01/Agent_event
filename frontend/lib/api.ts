// One small helper for every call to the backend.
//
// Why a wrapper instead of calling fetch() everywhere:
// - the API address and the login header are added in ONE place
// - errors become a readable Thai message instead of a silent failure
//
// Login: with Supabase set up, every call carries the Google login token
// (Authorization: Bearer ...). Without it, a test user id from localStorage is sent
// as X-User-Id instead (dev only, the backend refuses it once Supabase is on).

import type {
  AgentAction, Application, Briefing, CalendarItem, EventOut, Lane, LineCode, LineStatus, Report, UserProfile,
  WatchedUrl,
} from "./types";
import { forget, forgetAll } from "./cache";
import { demoRequest, isDemo } from "./demo";
import { tr } from "./lang";
import { accessToken, supabase } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const LOCAL = /\/\/(127\.0\.0\.1|localhost)/.test(API_URL); // the backend runs on this computer
const USER_KEY = "scout-user-id";

export function getUserId(): string | null {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null; // private mode or storage blocked
  }
}

export function setUserId(id: string | null) {
  forgetAll(); // the next user must never see this one's answers
  try {
    if (id) localStorage.setItem(USER_KEY, id);
    else localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore: the app still works for this visit */
  }
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatReply {
  reply: string;
  guard: "secret" | "crisis" | null; // the server answered with plain code; Claude never saw it
  tools_used: string[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Is someone signed in? (Google session, or a test user id when Supabase isn't set up.) */
export async function isSignedIn(): Promise<boolean> {
  if (isDemo()) return true; // demo mode: example data, no login (lib/demo.ts)
  return supabase ? (await accessToken()) !== null : getUserId() !== null;
}

async function authHeaders(): Promise<Record<string, string>> {
  if (supabase) {
    const token = await accessToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  const userId = getUserId();
  return userId ? { "X-User-Id": userId } : {};
}

// The free server falls asleep after 15 quiet minutes. Until it is awake it answers 429/502/503, or
// nothing at all (0).
const ASLEEP = [0, 429, 502, 503, 504];
const WAKE_WAITS = LOCAL ? [] : [2, 3, 5, 5, 8, 8, 10, 10, 12, 12]; // seconds between tries, 75 in total

let waking: Promise<boolean> | null = null;

/**
 * Ask /health until the server answers. True = awake.
 * Everyone who is waiting shares ONE promise: ten pages asking at once would only make it slower
 * (the host refuses to wake a server that gets too many calls).
 */
export function wakeServer(): Promise<boolean> {
  waking ??= (async () => {
    for (const seconds of WAKE_WAITS) {
      const awake = await fetch(`${API_URL}/health`).then((r) => r.ok, () => false);
      if (awake) return true;
      if (!navigator.onLine) return false; // no internet: waiting won't help
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }
    return false;
  })().finally(() => { waking = null; });
  return waking;
}

const unreachable = () => LOCAL
  ? "ต่อ backend ไม่ได้ (เปิด uvicorn อยู่ไหม?)"
  : tr("ต่อ server ไม่ได้ ลองเช็กอินเทอร์เน็ตดูนะ", "Can't reach the server. Check your internet and try again.");

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (isDemo()) {
    // Demo mode answers from memory, never from the real backend.
    try {
      return (await demoRequest(path, init)) as T;
    } catch (e) {
      throw new ApiError((e as { status?: number }).status ?? 500, e instanceof Error ? e.message : String(e));
    }
  }
  const auth = await authHeaders();
  // null = no answer at all (server asleep, or no internet)
  const send = () => fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...auth, ...init.headers },
  }).catch(() => null);

  let response = await send();
  // Reading twice changes nothing, so a GET waits for the server and asks again. A save, a delete or a
  // chat message is never sent twice by itself: the first one may have worked.
  const isRead = (init.method ?? "GET") === "GET";
  if (isRead && ASLEEP.includes(response?.status ?? 0) && await wakeServer()) response = await send();
  if (!response) throw new ApiError(0, unreachable());

  if (!response.ok) {
    let detail = ASLEEP.includes(response.status) ? unreachable() : response.statusText || `Error ${response.status}`;
    try {
      const body = await response.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      /* body wasn't JSON */
    }
    throw new ApiError(response.status, detail);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

/** A call that changes something: when it worked, drop the kept answers it made out of date. */
async function change<T>(outdated: string[], path: string, init: RequestInit): Promise<T> {
  const answer = await request<T>(path, init);
  forget(...outdated);
  return answer;
}
const BOARD = ["events", "applications", "calendar", "briefing", "decisions", "actions"];
const SITES = ["watched", "events"];
const PROFILE = ["profile", "events", "briefing"]; // the profile decides which events you can join

export const api = {
  createUser: () => request<{ id: number }>("/users", { method: "POST" }),
  me: () => request<{ id: number }>("/me"),
  deleteMe: () => request<void>("/me", { method: "DELETE" }),
  getConsent: () => request<{ version: string } | null>("/me/consent"),
  consent: () => request<{ version: string }>("/me/consent", { method: "POST", body: "{}" }),
  profile: () => request<UserProfile>("/me/profile"),
  saveProfile: (p: UserProfile) => change<UserProfile>(PROFILE, "/me/profile", { method: "PUT", body: JSON.stringify(p) }),

  chat: (messages: ChatMessage[]) =>
    request<ChatReply>("/me/chat", { method: "POST", body: JSON.stringify({ messages }) }),
  report: () => request<Report>("/me/report"),
  briefing: () => request<Briefing>("/me/briefing"),
  lineStatus: () => request<LineStatus>("/me/line"),
  lineCode: () => request<LineCode>("/me/line/code", { method: "POST" }),
  lineUnlink: () => request<void>("/me/line", { method: "DELETE" }),
  decisions: () => request<AgentAction[]>("/me/decisions"),
  decide: (id: number, choice: "approve" | "reject") =>
    change<AgentAction>(BOARD, `/me/decisions/${id}`, { method: "POST", body: JSON.stringify({ choice }) }),
  actions: (limit = 30) => request<AgentAction[]>(`/me/actions?limit=${limit}`),
  undo: (id: number) => change<AgentAction>(BOARD, `/me/actions/${id}/undo`, { method: "POST" }),

  events: () => request<EventOut[]>("/me/events"),
  calendar: (days = 14) => request<CalendarItem[]>(`/me/calendar?days=${days}`),
  applications: () => request<Application[]>("/me/applications"),
  setLane: (eventId: number, lane: Lane) =>
    change<Application>(BOARD, "/me/applications", { method: "PUT", body: JSON.stringify({ event_id: eventId, lane }) }),
  removeFromBoard: (eventId: number) => change<void>(BOARD, `/me/applications/${eventId}`, { method: "DELETE" }),

  watched: () => request<WatchedUrl[]>("/me/watched-urls"),
  addWatched: (url: string, follow_pattern: string | null, max_items = 5) =>
    change<WatchedUrl>(SITES, "/me/watched-urls", {
      method: "POST",
      body: JSON.stringify({ url, follow_pattern, max_items }),
    }),
  removeWatched: (id: number) => change<void>(SITES, `/me/watched-urls/${id}`, { method: "DELETE" }),
};
