"""Send today's LINE morning summaries from your own computer (same as POST /jobs/morning).

    python -m src.morning_run

Needs DATABASE_URL and LINE_CHANNEL_ACCESS_TOKEN in .env.
"""

from dotenv import load_dotenv

from src.api.app import create_app
from src.morning import send_morning_briefings
from src.notify.line import line_from_env


def main():
    load_dotenv()
    line = line_from_env()
    if line is None:
        raise SystemExit("LINE_CHANNEL_ACCESS_TOKEN is not set in .env")
    app = create_app()
    with app.state.session_factory() as db:
        result = send_morning_briefings(db, line, app.state.briefing_for)
    print(f"sent {result.sent} · quiet {result.quiet} · already sent {result.already_sent} · failed {result.failed}")
    for e in result.errors:
        print(" ", e)


if __name__ == "__main__":
    main()
