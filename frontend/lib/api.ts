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
import { demoRequest, isDemo } from "./demo";
import { accessToken, supabase } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const USER_KEY = "scout-user-id";

export function getUserId(): string | null {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null; // private mode or storage blocked
  }
}

export function setUserId(id: string | null) {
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
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...auth,
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, "ต่อ backend ไม่ได้ (เปิด uvicorn อยู่ไหม?)");
  }
  if (!response.ok) {
    let detail = response.statusText;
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

export const api = {
  createUser: () => request<{ id: number }>("/users", { method: "POST" }),
  me: () => request<{ id: number }>("/me"),
  deleteMe: () => request<void>("/me", { method: "DELETE" }),
  getConsent: () => request<{ version: string } | null>("/me/consent"),
  consent: () => request<{ version: string }>("/me/consent", { method: "POST", body: "{}" }),
  profile: () => request<UserProfile>("/me/profile"),
  saveProfile: (p: UserProfile) => request<UserProfile>("/me/profile", { method: "PUT", body: JSON.stringify(p) }),

  chat: (messages: ChatMessage[]) =>
    request<ChatReply>("/me/chat", { method: "POST", body: JSON.stringify({ messages }) }),
  report: () => request<Report>("/me/report"),
  briefing: () => request<Briefing>("/me/briefing"),
  lineStatus: () => request<LineStatus>("/me/line"),
  lineCode: () => request<LineCode>("/me/line/code", { method: "POST" }),
  lineUnlink: () => request<void>("/me/line", { method: "DELETE" }),
  decisions: () => request<AgentAction[]>("/me/decisions"),
  decide: (id: number, choice: "approve" | "reject") =>
    request<AgentAction>(`/me/decisions/${id}`, { method: "POST", body: JSON.stringify({ choice }) }),
  actions: (limit = 30) => request<AgentAction[]>(`/me/actions?limit=${limit}`),
  undo: (id: number) => request<AgentAction>(`/me/actions/${id}/undo`, { method: "POST" }),

  events: () => request<EventOut[]>("/me/events"),
  calendar: (days = 14) => request<CalendarItem[]>(`/me/calendar?days=${days}`),
  applications: () => request<Application[]>("/me/applications"),
  setLane: (eventId: number, lane: Lane) =>
    request<Application>("/me/applications", { method: "PUT", body: JSON.stringify({ event_id: eventId, lane }) }),
  removeFromBoard: (eventId: number) => request<void>(`/me/applications/${eventId}`, { method: "DELETE" }),

  watched: () => request<WatchedUrl[]>("/me/watched-urls"),
  addWatched: (url: string, follow_pattern: string | null, max_items = 5) =>
    request<WatchedUrl>("/me/watched-urls", {
      method: "POST",
      body: JSON.stringify({ url, follow_pattern, max_items }),
    }),
  removeWatched: (id: number) => request<void>(`/me/watched-urls/${id}`, { method: "DELETE" }),
};
