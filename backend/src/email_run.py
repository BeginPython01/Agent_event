"""Run Scout's email flow for one user with REAL Gmail + Calendar.

    python -m src.email_run --user-id 1

First run opens a browser for Google login (see google_clients.py).
Run it on your own computer, not on a server.
"""

import argparse

import anthropic
from dotenv import load_dotenv

from src.db import User, make_session_factory
from src.email_pipeline import process_emails
from src.email_triage import triage_email
from src.extract import extract_events
from src.google_clients import GmailApiClient, GoogleCalendarClient, load_credentials
from src.pipeline import save_email_events


def main() -> None:
    load_dotenv()
    parser = argparse.ArgumentParser(description="Read event emails and update Google Calendar")
    parser.add_argument("--user-id", type=int, default=1)
    args = parser.parse_args()

    creds = load_credentials()
    claude = anthropic.Anthropic()
    Session = make_session_factory()
    with Session() as session:
        if session.get(User, args.user_id) is None:
            raise SystemExit(f"No user {args.user_id} in the database. Create one via the API first.")
        summary = process_emails(
            session, args.user_id,
            gmail=GmailApiClient(creds),
            triage=lambda doc: triage_email(doc, client=claude),
            cal=GoogleCalendarClient(creds),
        )
        # Emails that announce a NEW event go through extract.py, like a web page.
        saved = save_email_events(session, args.user_id, summary.new_opportunities,
                                  extract=lambda doc: extract_events(doc, client=claude))
        session.commit()

    print(f"emails read: {summary.emails_read}  skipped (seen before): {summary.emails_skipped}")
    print(f"Claude calls: {summary.llm_calls}  auto actions: {summary.auto_actions}  asked you: {summary.asked}")
    print(f"new events found in emails: {len(summary.new_opportunities)}  saved to your feed: {saved.events_saved}")
    for error in summary.errors + saved.errors:
        print(f"[error] {error}")


if __name__ == "__main__":
    main()
