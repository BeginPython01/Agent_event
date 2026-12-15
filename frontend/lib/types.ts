// Types that match the backend's Pydantic models (backend/src/models.py, src/api/schemas.py).
// Keeping them in one file means if the backend changes, we fix the types in one place.

export type EligibilityStatus = "eligible" | "not_eligible" | "unsure";
export type Lane = "interested" | "drafting" | "applied" | "awaiting_result" | "done";

export interface ScoutEvent {
  name: string;
  category: "hackathon" | "workshop" | "camp" | "competition" | "talk" | "other";
  event_start: string | null; // ISO date "2026-12-10"
  event_end: string | null;
  registration_deadline: string | null;
  location: string | null;
  is_online: boolean | null;
  fee_amount: number | null;
  fee_currency: string | null;
  register_url: string | null;
  organizer: string | null;
  activity_hours: number | null;
  source_ref: string | null;
  /** The page's own cover picture (og:image). Missing on events saved before 16 Dec. */
  image_url?: string | null;
  confidence: { registration_deadline: number; event_dates: number; eligibility: number };
}

export interface EventOut {
  id: number;
  event: ScoutEvent;
  eligibility: { status: EligibilityStatus; reasons: string[] };
  lane: Lane | null;
}

export interface AgentAction {
  id: number;
  created_at: string;
  kind: string;
  summary: string;
  reason: string | null;
  source_ref: string | null;
  autonomy: "auto" | "asked" | "approved" | "rejected" | "undone";
  undoable: boolean;
}

export interface Report {
  pages_read: number;
  emails_read: number;
  calendar_changes: number;
  new_events: number;
  filtered_out: number;
  pending_decisions: number;
}

export interface CalendarItem {
  date: string;
  kind: "event" | "deadline";
  event_id: number;
  name: string;
  lane: Lane | null;
}

export interface Application {
  id: number;
  event_id: number;
  lane: Lane;
  event_name: string;
  updated_at: string;
}

export interface WatchedUrl {
  id: number;
  url: string;
  follow_pattern: string | null;
  max_items: number;
  created_at: string;
}

export type StudyLevel = "high_school" | "vocational" | "undergraduate" | "postgraduate" | "working" | "other";

export interface UserProfile {
  birth_year: number | null;
  university: string | null;
  level: StudyLevel | null;
  year_of_study: number | null;
  major: string | null;
  nationality: string | null;
  max_fee: number | null;
  interests: string[];
}

/** Scout's morning summary (GET /me/briefing): only what's coming up, most urgent first. */
export interface BriefingItem {
  kind: "deadline" | "event" | "decision" | "new_event";
  text: string;
  days_left: number | null;
  event_id: number | null;
  urgent: boolean;
}

export interface Briefing {
  day: string;
  headline: string;
  items: BriefingItem[];
  lane_counts: Record<string, number>;
  text: string; // plain-text version, the same words LINE will get later
}

/** LINE link status (GET /me/line). */
export interface LineStatus {
  available: boolean; // LINE is set up on the server
  linked: boolean;
  add_friend_url: string | null;
}

export interface LineCode {
  code: string;
  expires_at: string;
  add_friend_url: string | null;
  send_url: string | null; // opens Scout's LINE chat with the code already typed
}
