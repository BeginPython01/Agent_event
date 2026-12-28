"""Real Gmail and Google Calendar clients (Phase 3, step 6).

They do the same job as the fakes in tests/, so the rest of the code
(email_pipeline.py, calendar.py) doesn't change at all: only this file talks
to Google.

Login (OAuth) happens once on YOUR computer: a browser opens, you click Allow,
and we save token.json so next time there's no login. Both credentials.json
and token.json are git-ignored. Never commit them.
"""

from datetime import date, timedelta
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

# Smallest permissions that do the job (brief section 3):
# - read emails, never send/delete
# - create/edit events, not change calendar settings or sharing
SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/calendar.events",
]
BACKEND_DIR = Path(__file__).resolve().parent.parent
CREDENTIALS_FILE = BACKEND_DIR / "credentials.json"  # downloaded from Google Cloud (the app's key)
TOKEN_FILE = BACKEND_DIR / "token.json"  # your personal login, created on first run


def load_credentials() -> Credentials:
    """Return working Google credentials, logging in with a browser if needed."""
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if creds and creds.valid:
        return creds
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())  # silent: no browser needed
    else:
        if not CREDENTIALS_FILE.exists():
            raise FileNotFoundError(f"Missing {CREDENTIALS_FILE}. Download it from Google Cloud (OAuth client, Desktop app).")
        flow = InstalledAppFlow.from_client_secrets_file(str(CREDENTIALS_FILE), SCOPES)
        creds = flow.run_local_server(port=0)  # opens the browser, waits for "Allow"
    TOKEN_FILE.write_text(creds.to_json())
    return creds



def saved_credentials() -> Credentials | None:
    """Credentials from token.json only, never opening a browser.

    The API server uses this: a server must not pop up a login window. If there
    is no token yet, run `python -m src.email_run` once on your computer.
    """
    if not TOKEN_FILE.exists():
        return None
    creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        TOKEN_FILE.write_text(creds.to_json())
    return creds if creds.valid else None

class GmailApiClient:
    """Implements sources.gmail.GmailClient with the real Gmail API."""

    def __init__(self, creds: Credentials):
        self.service = build("gmail", "v1", credentials=creds)

    def list_message_ids(self, query: str, max_results: int) -> list[str]:
        result = self.service.users().messages().list(userId="me", q=query, maxResults=max_results).execute()
        return [m["id"] for m in result.get("messages", [])]

    def get_message(self, message_id: str) -> dict:
        return self.service.users().messages().get(userId="me", id=message_id, format="full").execute()


# --- Calendar ----------------------------------------------------------------
# Google all-day events use an EXCLUSIVE end date: a one-day event on 10 Dec
# is start=10 Dec, end=11 Dec. Our code uses inclusive dates (start=end=10 Dec),
# so we convert in exactly two places: to_google_body() and from_google_event().

def to_google_body(summary: str | None = None, start: date | None = None, end: date | None = None,
                   description: str | None = None, reminder_minutes: int | None = None,
                   set_reminder: bool = False) -> dict:
    body: dict = {}
    if summary is not None:
        body["summary"] = summary
    if description is not None:
        body["description"] = description
    if start is not None:
        body["start"] = {"date": start.isoformat()}
    if end is not None:
        body["end"] = {"date": (end + timedelta(days=1)).isoformat()}
    if set_reminder:
        if reminder_minutes is None:
            body["reminders"] = {"useDefault": True}
        else:
            body["reminders"] = {"useDefault": False,
                                 "overrides": [{"method": "popup", "minutes": reminder_minutes}]}
    return body


def from_google_event(event: dict) -> dict:
    overrides = event.get("reminders", {}).get("overrides") or []
    return {
        "summary": event.get("summary", ""),
        "start": date.fromisoformat(event["start"]["date"]),
        "end": date.fromisoformat(event["end"]["date"]) - timedelta(days=1),
        "reminder_minutes": overrides[0]["minutes"] if overrides else None,
    }


class GoogleCalendarClient:
    """Implements calendar.CalendarClient with the real Google Calendar API (primary calendar)."""

    def __init__(self, creds: Credentials, calendar_id: str = "primary"):
        self.service = build("calendar", "v3", credentials=creds)
        self.calendar_id = calendar_id

    def create_event(self, summary: str, start: date, end: date, description: str) -> str:
        body = to_google_body(summary, start, end, description)
        # A private tag so anyone can see later that Scout made this event.
        body["extendedProperties"] = {"private": {"createdBy": "scout"}}
        event = self.service.events().insert(calendarId=self.calendar_id, body=body).execute()
        return event["id"]

    def get_event(self, event_id: str) -> dict | None:
        from googleapiclient.errors import HttpError

        try:
            event = self.service.events().get(calendarId=self.calendar_id, eventId=event_id).execute()
        except HttpError as e:
            if e.resp.status in (404, 410):
                return None  # deleted
            raise
        if event.get("status") == "cancelled" or "date" not in event.get("start", {}):
            return None  # cancelled, or a timed event we don't manage
        return from_google_event(event)

    def update_event(self, event_id: str, **fields) -> None:
        body = to_google_body(summary=fields.get("summary"), start=fields.get("start"), end=fields.get("end"),
                              reminder_minutes=fields.get("reminder_minutes"),
                              set_reminder="reminder_minutes" in fields)
        # patch = change only these fields, keep everything else the user may have edited
        self.service.events().patch(calendarId=self.calendar_id, eventId=event_id, body=body).execute()

    def delete_event(self, event_id: str) -> None:
        self.service.events().delete(calendarId=self.calendar_id, eventId=event_id).execute()
