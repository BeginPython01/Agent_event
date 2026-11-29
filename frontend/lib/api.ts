// One small helper for every call to the backend.
//
// Why a wrapper instead of calling fetch() everywhere:
// - the API address and the login header are added in ONE place
// - errors become a readable Thai message instead of a silent failure
//
// Login: until Google login (Phase 4d), the user id is kept in localStorage and
// sent as the X-User-Id header. Dev only, like the backend says.

import type {
  AgentAction, Application, CalendarItem, EventOut, Lane, Report, UserProfile, WatchedUrl,
} from "./types";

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

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const userId = getUserId();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(userId ? { "X-User-Id": userId } : {}),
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
  deleteMe: () => request<void>("/me", { method: "DELETE" }),
  consent: () => request<{ version: string }>("/me/consent", { method: "POST", body: "{}" }),
  profile: () => request<UserProfile>("/me/profile"),
  saveProfile: (p: UserProfile) => request<UserProfile>("/me/profile", { method: "PUT", body: JSON.stringify(p) }),

  report: () => request<Report>("/me/report"),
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

  watched: () => request<WatchedUrl[]>("/me/watched-urls"),
  addWatched: (url: string, follow_pattern: string | null, max_items = 5) =>
    request<WatchedUrl>("/me/watched-urls", {
      method: "POST",
      body: JSON.stringify({ url, follow_pattern, max_items }),
    }),
  removeWatched: (id: number) => request<void>(`/me/watched-urls/${id}`, { method: "DELETE" }),
};
