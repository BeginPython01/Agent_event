"""Scout REST API.

Run locally (from the backend/ folder):
    uvicorn src.api.app:app --reload
then open http://127.0.0.1:8000/docs to try every endpoint in the browser.

Who is "me"? The web app signs in with Google through Supabase and sends the
login token as `Authorization: Bearer <token>` (checked in src/auth.py).
The old `X-User-Id` header still works for local development and tests, but
only when Supabase isn't set up or ALLOW_DEV_LOGIN=true. Never on the real server.
"""

import os
import secrets
import time
from collections.abc import Iterator
from dataclasses import asdict
from urllib.parse import quote
from datetime import date, datetime, timedelta, timezone

import anthropic
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from src import calendar
from src.auth import InvalidToken, dev_login_from_env, verifier_from_env
from src.agent.briefing import Briefing, briefing_text, build_briefing
from src.agent.chat import ChatData, chat
from src.agent.actions import UndoError, log_action, move_after_yes, undo_action
from src.api.schemas import (
    AgentActionOut, ApplicationIn, ApplicationOut, BriefingItemOut, BriefingOut, CalendarItemOut, ChatIn, ChatOut, ConsentIn, ConsentOut, CreatedUser, DecisionIn, EventOut, LineCodeOut, LineStatusOut, MorningRunOut,
    ReportOut, RunSummaryOut, WatchedUrlIn, WatchedUrlOut,
)
from src.db import (
    AgentAction, Application, AuthIdentity, CalendarLink, Consent, EventRow, NotificationChannel, ProcessedEmail, User, WatchedUrl,
    make_session_factory, user_profile,
)
from src.eligibility import check_eligibility
from src.keep_awake import start_keep_awake
from src.models import Event, UserProfile
from src.morning import send_morning_briefings
from src.notify.line import line_from_env, verify_signature
from src.notify.linking import WebhookHandler, new_code
from src.pipeline import run_pipeline, user_event_rows, user_events

CALENDAR_KINDS = ("calendar_add_draft", "calendar_move", "reminder_set")


def default_calendar() -> calendar.CalendarClient:
    """The real Google Calendar, using token.json made by `python -m src.email_run`."""
    from src.google_clients import GoogleCalendarClient, saved_credentials

    creds = saved_credentials()
    if creds is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE,
                            "ยังไม่ได้เชื่อม Google Calendar (รัน python -m src.email_run ครั้งแรกก่อน)")
    return GoogleCalendarClient(creds)


def use_thai_time() -> None:
    """Make date.today() mean "today in Thailand".

    The server's clock runs on UTC, 7 hours behind. From midnight to 07:00 Thai time it still said
    "yesterday", so finished events stayed in the list and the calendar started a day early.
    Saved times don't change: those are always written in UTC (see as_utc below).
    """
    os.environ.setdefault("TZ", "Asia/Bangkok")
    if hasattr(time, "tzset"):  # Windows doesn't have it, but your own computer is on Thai time already
        time.tzset()


def as_utc(moment: datetime) -> datetime:
    """SQLite forgets the timezone. Our times are always UTC, so say so, or the
    browser would read them as Thai time and show them 7 hours off."""
    return moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)


def action_out(action: AgentAction) -> AgentActionOut:
    return AgentActionOut(
        id=action.id, created_at=as_utc(action.created_at), kind=action.kind, summary=action.summary,
        reason=action.reason, source_ref=action.source_ref, autonomy=action.autonomy,
        undoable=bool(action.undo_payload) and action.autonomy != "undone",
    )


def line_send_url(basic_id: str | None, code: str) -> str | None:
    """A link that opens Scout's LINE chat with the code already typed, so the student only taps Send.

    LINE's own URL scheme: https://line.me/R/oaMessage/{basic id}/?{text}. Without a basic id we can't
    build it, and the web app just shows the code to type by hand.
    """
    if not basic_id:
        return None
    return f"https://line.me/R/oaMessage/{quote(basic_id)}/?{quote(code)}"


def line_add_friend_url(basic_id: str | None) -> str | None:
    """LINE's own "add friend" link for an Official Account: https://line.me/R/ti/p/{basic id}.

    Used when LINE_ADD_FRIEND_URL isn't set, so one setting (the basic id) is enough for both links.
    """
    if not basic_id:
        return None
    return f"https://line.me/R/ti/p/{quote(basic_id)}"


def create_app(database_url: str | None = None, calendar_factory=default_calendar,
               verifier=None, allow_dev_login: bool | None = None, chat_client=None,
               line_client=None, line_secret: str | None = None, job_secret: str | None = None) -> FastAPI:
    """Build the app. Tests pass a temporary database, a fake calendar, a fake login verifier and a fake LINE."""
    load_dotenv()
    use_thai_time()
    # LINE is optional: without a token every LINE feature says "not available" instead of crashing.
    line_client = line_client or line_from_env()
    line_secret = line_secret if line_secret is not None else os.getenv("LINE_CHANNEL_SECRET", "")
    job_secret = job_secret if job_secret is not None else os.getenv("JOB_SECRET", "")
    line_basic_id = os.getenv("LINE_BOT_BASIC_ID", "").strip() or None  # e.g. "@123abcde" (optional)
    add_friend_url = os.getenv("LINE_ADD_FRIEND_URL") or line_add_friend_url(line_basic_id)
    webhook = WebhookHandler(line_client, app_url=os.getenv("APP_URL", "")) if line_client else None
    verifier = verifier or verifier_from_env()
    if allow_dev_login is None:
        allow_dev_login = dev_login_from_env(has_verifier=verifier is not None)
    # telemetry off: newer FastAPI sends OpenTelemetry data on every request, and on
    # Render that crashed every request (500). We don't collect telemetry, so turn it off.
    app = FastAPI(
        title="Scout API",
        description="Campus event agent: backend for the web app.",
        telemetry={"tracing": False, "metrics": False, "logs": False},
    )
    app.state.session_factory = make_session_factory(database_url)
    start_keep_awake()  # only on Render: pings our own /health every 10 min so the free server doesn't sleep

    # CORS: the browser only lets the web app (another address, e.g. localhost:3000)
    # call this API if we list that address here.
    # max_age: before a call the browser first asks "may I?" (a preflight). It may remember our answer
    # for 2 hours instead of the default 10 minutes, so most calls make one trip instead of two.
    origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",")
    app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in origins],
                       allow_methods=["*"], allow_headers=["*"], max_age=7200)

    # ---- dependencies (FastAPI runs these before each request) -------------
    def get_db(request: Request) -> Iterator[Session]:
        with request.app.state.session_factory() as session:
            yield session

    def current_user(authorization: str | None = Header(None, description="Bearer <Supabase login token>"),
                     x_user_id: int | None = Header(None, description="Dev-only login (local computer only)."),
                     db: Session = Depends(get_db)) -> User:
        # 1) Real login: a Supabase token.
        if authorization and authorization.lower().startswith("bearer ") and verifier is not None:
            try:
                subject = verifier.verify(authorization[7:].strip())
            except InvalidToken:
                raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Login expired or invalid. Please sign in again.")
            identity = db.scalar(select(AuthIdentity).where(AuthIdentity.subject == subject))
            if identity is not None:
                return db.get(User, identity.user_id)
            # First time this Google account signs in: make a Scout user for it.
            user = User(interests=[])
            db.add(user)
            db.flush()  # gives user.id before we link it
            db.add(AuthIdentity(user_id=user.id, subject=subject))
            try:
                db.commit()
            except IntegrityError:
                # Two requests signed in at the same moment and the other one won. Use its user.
                db.rollback()
                identity = db.scalar(select(AuthIdentity).where(AuthIdentity.subject == subject))
                return db.get(User, identity.user_id)
            return user
        # 2) Dev login: only if allowed (never on the deployed server).
        if x_user_id is not None and allow_dev_login:
            user = db.get(User, x_user_id)
            if user is None:
                raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found. Create one with POST /users")
            return user
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in.")

    def get_calendar() -> calendar.CalendarClient:
        return calendar_factory()

    # ---- users & profile ----------------------------------------------------
    @app.get("/health")
    def health() -> dict:
        return {"ok": True}

    @app.post("/users", response_model=CreatedUser, status_code=201, tags=["users"])
    def create_user(profile: UserProfile | None = None, db: Session = Depends(get_db)):
        """Dev only: make a test user. With Google login, users are created on first sign-in."""
        if not allow_dev_login:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Test accounts are off. Sign in with Google.")
        user = User(**(profile or UserProfile()).model_dump())
        db.add(user)
        db.commit()
        return CreatedUser(id=user.id)

    @app.get("/me/profile", response_model=UserProfile, tags=["users"])
    def get_profile(user: User = Depends(current_user)):
        return user_profile(user)

    @app.put("/me/profile", response_model=UserProfile, tags=["users"])
    def update_profile(profile: UserProfile, user: User = Depends(current_user), db: Session = Depends(get_db)):
        for key, value in profile.model_dump().items():
            setattr(user, key, value)
        db.commit()
        return user_profile(user)

    @app.post("/me/consent", response_model=ConsentOut, status_code=201, tags=["users"])
    def give_consent(body: ConsentIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """PDPA: record that the user agreed to the privacy notice (the checkbox on the login page)."""
        consent = Consent(user_id=user.id, version=body.version)
        db.add(consent)
        db.commit()
        return ConsentOut(version=consent.version, agreed_at=as_utc(consent.agreed_at))

    @app.get("/me/consent", response_model=ConsentOut | None, tags=["users"])
    def get_consent(user: User = Depends(current_user), db: Session = Depends(get_db)):
        consent = db.scalar(select(Consent).where(Consent.user_id == user.id).order_by(Consent.id.desc()))
        return ConsentOut(version=consent.version, agreed_at=as_utc(consent.agreed_at)) if consent else None

    @app.get("/me", response_model=CreatedUser, tags=["users"])
    def who_am_i(user: User = Depends(current_user)):
        """Your Scout user id (needed for `python -m src.email_run --user-id N`)."""
        return CreatedUser(id=user.id)

    @app.delete("/me", status_code=204, tags=["users"])
    def delete_me(user: User = Depends(current_user), db: Session = Depends(get_db)):
        """PDPA: delete the user and everything linked to them."""
        db.delete(user)
        db.commit()

    # ---- watched URLs -------------------------------------------------------
    @app.get("/me/watched-urls", response_model=list[WatchedUrlOut], tags=["sources"])
    def list_watched(user: User = Depends(current_user), db: Session = Depends(get_db)):
        return db.scalars(select(WatchedUrl).where(WatchedUrl.user_id == user.id).order_by(WatchedUrl.id)).all()

    @app.post("/me/watched-urls", response_model=WatchedUrlOut, status_code=201, tags=["sources"])
    def add_watched(body: WatchedUrlIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
        watched = WatchedUrl(user_id=user.id, **body.model_dump())
        db.add(watched)
        try:
            db.commit()
        except IntegrityError:
            raise HTTPException(status.HTTP_409_CONFLICT, "You already watch this URL")
        return watched

    @app.delete("/me/watched-urls/{watched_id}", status_code=204, tags=["sources"])
    def remove_watched(watched_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
        watched = db.get(WatchedUrl, watched_id)
        if watched is None or watched.user_id != user.id:  # never let one user touch another's data
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found")
        db.delete(watched)
        db.commit()

    # ---- events feed --------------------------------------------------------
    @app.get("/me/events", response_model=list[EventOut], tags=["events"])
    def my_events(include_not_eligible: bool = False, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Upcoming events from the user's sources, each with an eligibility check.

        Eligibility is computed here on every request instead of being stored:
        it's plain code and fast, and the answer stays right when the user
        edits their profile.
        """
        today = date.today()
        rows = user_event_rows(db, user, today)  # finished events are left out by the database
        lanes = {a.event_id: a.lane for a in db.scalars(select(Application).where(Application.user_id == user.id))}
        profile = user_profile(user)

        results = []
        for row in rows:
            event = Event.model_validate(row.data)
            eligibility = check_eligibility(event, profile, today)
            if eligibility.status == "not_eligible" and not include_not_eligible:
                continue
            results.append(EventOut(id=row.id, event=event, eligibility=eligibility, lane=lanes.get(row.id)))
        # Soonest deadline first; events without a deadline go last.
        results.sort(key=lambda r: (r.event.registration_deadline or date.max, r.event.event_start or date.max))
        return results

    # ---- applications board -------------------------------------------------
    @app.get("/me/applications", response_model=list[ApplicationOut], tags=["applications"])
    def list_applications(user: User = Depends(current_user), db: Session = Depends(get_db)):
        rows = db.execute(
            select(Application, EventRow.name).join(EventRow).where(Application.user_id == user.id)
        ).all()
        return [ApplicationOut(id=a.id, event_id=a.event_id, lane=a.lane, event_name=name, updated_at=a.updated_at)
                for a, name in rows]

    @app.put("/me/applications", response_model=ApplicationOut, tags=["applications"])
    def set_application(body: ApplicationIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Put an event on the board, or move it to another lane."""
        app_row = db.scalar(select(Application).where(Application.user_id == user.id,
                                                       Application.event_id == body.event_id))
        # Only events from your own sources, or already on your board (you may have stopped watching the
        # site since). Without this check, trying ids 1, 2, 3... would show names from other people's emails.
        if app_row is None:
            event_row = db.scalar(user_events(user.id).where(EventRow.id == body.event_id))
        else:
            event_row = db.get(EventRow, body.event_id)
        if event_row is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
        if app_row is None:
            app_row = Application(user_id=user.id, event_id=body.event_id, lane=body.lane)
            db.add(app_row)
        else:
            app_row.lane = body.lane
        db.commit()
        return ApplicationOut(id=app_row.id, event_id=app_row.event_id, lane=app_row.lane,
                              event_name=event_row.name, updated_at=app_row.updated_at)

    @app.delete("/me/applications/{event_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["applications"])
    def remove_application(event_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Take an event off the board (the app's undo after a swipe right). Only your own row."""
        app_row = db.scalar(select(Application).where(Application.user_id == user.id,
                                                       Application.event_id == event_id))
        if app_row is not None:  # already gone = nothing to do, still a success
            db.delete(app_row)
            db.commit()

    # ---- Scout's timeline ---------------------------------------------------
    @app.get("/me/actions", response_model=list[AgentActionOut], tags=["agent"])
    def my_actions(limit: int = 50, user: User = Depends(current_user), db: Session = Depends(get_db)):
        rows = db.scalars(
            select(AgentAction).where(AgentAction.user_id == user.id)
            .order_by(AgentAction.created_at.desc(), AgentAction.id.desc()).limit(min(limit, 200))
        ).all()
        return [action_out(a) for a in rows]

    @app.post("/me/actions/{action_id}/undo", response_model=AgentActionOut, tags=["agent"])
    def undo(action_id: int, user: User = Depends(current_user), db: Session = Depends(get_db),
             cal: calendar.CalendarClient = Depends(get_calendar)):
        """Reverse something Scout did by itself (brief 4.1: every auto action can be undone)."""
        try:
            action = undo_action(db, user.id, action_id, cal)
        except UndoError as e:
            raise HTTPException(status.HTTP_409_CONFLICT, str(e))
        except LookupError as e:
            raise HTTPException(status.HTTP_404_NOT_FOUND, f"หานัดในปฏิทินไม่เจอ: {e}")
        db.commit()
        return action_out(action)

    # ---- "รอคุณตัดสินใจ" cards ------------------------------------------------
    @app.get("/me/decisions", response_model=list[AgentActionOut], tags=["agent"])
    def my_decisions(user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Things Scout did NOT do by itself and is waiting for the user to answer."""
        rows = db.scalars(
            select(AgentAction).where(AgentAction.user_id == user.id, AgentAction.autonomy == "asked")
            .order_by(AgentAction.created_at.desc(), AgentAction.id.desc())
        ).all()
        return [action_out(a) for a in rows]

    @app.post("/me/decisions/{action_id}", response_model=AgentActionOut, tags=["agent"])
    def decide_card(action_id: int, body: DecisionIn, user: User = Depends(current_user),
                    db: Session = Depends(get_db)):
        """Record the user's answer. The answer itself is logged too, so the timeline shows it."""
        action = db.get(AgentAction, action_id)
        if action is None or action.user_id != user.id or action.autonomy != "asked":
            raise HTTPException(status.HTTP_404_NOT_FOUND, "ไม่พบเรื่องที่รอตัดสินใจนี้")
        if action.kind == "ask_move" and body.choice == "approve":
            # Move first, mark "approved" after: if the calendar fails, the card stays open.
            # get_calendar() is called only here, so other cards still work without Google Calendar.
            try:
                move_after_yes(db, action, get_calendar())
            except LookupError as e:
                raise HTTPException(status.HTTP_404_NOT_FOUND, f"หานัดในปฏิทินไม่เจอ: {e}")
        action.autonomy = "approved" if body.choice == "approve" else "rejected"
        word = "อนุมัติ" if body.choice == "approve" else "ปฏิเสธ"
        log_action(db, [user.id], "decision", f"คุณ{word}: {action.summary}", source_ref=action.source_ref,
                   autonomy=action.autonomy)
        db.commit()
        return action_out(action)

    # ---- calendar -----------------------------------------------------------
    @app.post("/me/calendar/{link_id}/confirm", status_code=204, tags=["calendar"])
    def confirm_draft(link_id: int, user: User = Depends(current_user), db: Session = Depends(get_db),
                      cal: calendar.CalendarClient = Depends(get_calendar)):
        """Turn a "[ร่าง]" event into a real one. Brief 4.1: this needs the user, so it's an endpoint, not auto."""
        link = db.get(CalendarLink, link_id)
        if link is None or link.user_id != user.id:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found")
        event = cal.get_event(link.calendar_event_id)
        if event is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "หานัดในปฏิทินไม่เจอ")
        cal.update_event(link.calendar_event_id, summary=event["summary"].removeprefix(calendar.DRAFT_PREFIX))
        link.is_draft = False
        log_action(db, [user.id], "calendar_confirm", f"ยืนยันนัด “{event['summary']}” เป็นนัดจริง",
                   autonomy="approved")
        db.commit()

    @app.get("/me/calendar", response_model=list[CalendarItemOut], tags=["calendar"])
    def my_calendar(days: int = 14, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Event days and deadlines of events on the user's board, for the next `days` days."""
        today = date.today()
        end = today + timedelta(days=min(days, 60))
        rows = db.execute(select(Application, EventRow).join(EventRow).where(Application.user_id == user.id)).all()
        items: list[CalendarItemOut] = []
        for app_row, event_row in rows:
            event = Event.model_validate(event_row.data)
            for day, kind in ((event.event_start, "event"), (event.registration_deadline, "deadline")):
                if day and today <= day <= end:
                    items.append(CalendarItemOut(date=day, kind=kind, event_id=event_row.id,
                                                 name=event_row.name, lane=app_row.lane))
        items.sort(key=lambda i: i.date)
        return items

    # ---- "รายงานตัว" ----------------------------------------------------------
    @app.get("/me/report", response_model=ReportOut, tags=["agent"])
    def my_report(user: User = Depends(current_user), db: Session = Depends(get_db)):
        """Numbers for the greeting at the top of the Scout page (last 24 hours)."""
        since = datetime.now(timezone.utc) - timedelta(hours=24)
        recent = db.scalars(select(AgentAction).where(AgentAction.user_id == user.id,
                                                       AgentAction.created_at >= since)).all()

        def count(*kinds: str) -> int:
            return sum(1 for a in recent if a.kind in kinds and a.autonomy != "undone")

        filtered = sum(len((a.reason or "").splitlines()) for a in recent if a.kind == "filter_out")
        emails = db.scalar(select(func.count()).select_from(ProcessedEmail).where(
            ProcessedEmail.user_id == user.id, ProcessedEmail.processed_at >= since))
        new_events = sum(1 for row in user_event_rows(db, user) if as_utc(row.created_at) >= since)
        pending = db.scalar(select(func.count()).select_from(AgentAction).where(
            AgentAction.user_id == user.id, AgentAction.autonomy == "asked"))
        return ReportOut(pages_read=count("read_source", "extract", "skip_unchanged"), emails_read=emails,
                         calendar_changes=count(*CALENDAR_KINDS), new_events=new_events,
                         filtered_out=filtered, pending_decisions=pending)

    # ---- morning summary ------------------------------------------------------
    def briefing_for(user: User, db: Session) -> Briefing:
        """One place that builds the summary, used by the web card AND the LINE morning job."""
        return build_briefing(
            calendar=my_calendar(days=7, user=user, db=db),
            events=my_events(include_not_eligible=False, user=user, db=db),
            applications=list_applications(user=user, db=db),
            pending_decisions=len(my_decisions(user=user, db=db)),
        )

    app.state.briefing_for = briefing_for  # so `python -m src.morning_run` can reuse it

    @app.get("/me/briefing", response_model=BriefingOut, tags=["agent"])
    def my_briefing(user: User = Depends(current_user), db: Session = Depends(get_db)):
        """What's coming up in the next 7 days, most urgent first. Plain code, no AI, free to call."""
        b = briefing_for(user, db)
        return BriefingOut(day=b.day, headline=b.headline, lane_counts=b.lane_counts, text=briefing_text(b),
                           items=[BriefingItemOut(**vars(i)) for i in b.items])

    # ---- LINE -------------------------------------------------------------------
    def line_channel(db: Session, user: User) -> NotificationChannel | None:
        return db.scalar(select(NotificationChannel).where(NotificationChannel.user_id == user.id,
                                                           NotificationChannel.kind == "line"))

    @app.get("/me/line", response_model=LineStatusOut, tags=["line"])
    def line_status(user: User = Depends(current_user), db: Session = Depends(get_db)):
        return LineStatusOut(available=line_client is not None, linked=line_channel(db, user) is not None,
                             add_friend_url=add_friend_url)

    @app.post("/me/line/code", response_model=LineCodeOut, tags=["line"])
    def line_code(user: User = Depends(current_user), db: Session = Depends(get_db)):
        """A 6-digit code (valid 15 minutes). The student sends it to Scout on LINE to link the two."""
        if line_client is None:
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "ยังไม่ได้ตั้งค่า LINE บน server")
        row = new_code(db, user.id)
        return LineCodeOut(code=row.code, expires_at=as_utc(row.expires_at), add_friend_url=add_friend_url,
                           send_url=line_send_url(line_basic_id, row.code))

    @app.delete("/me/line", status_code=204, tags=["line"])
    def line_unlink(user: User = Depends(current_user), db: Session = Depends(get_db)):
        channel = line_channel(db, user)
        if channel is not None:
            db.delete(channel)
            log_action(db, [user.id], "line_unlinked", "เลิกเชื่อม LINE แล้ว Scout จะไม่ส่งข้อความทาง LINE")
            db.commit()

    @app.post("/line/webhook", tags=["line"], include_in_schema=False)
    async def line_webhook(request: Request, x_line_signature: str | None = Header(None)):
        """LINE calls this when someone adds Scout as a friend or sends it a message."""
        body = await request.body()  # the raw bytes: the signature is over these exact bytes
        if webhook is None or not verify_signature(body, x_line_signature, line_secret):
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Bad signature")
        with request.app.state.session_factory() as db:
            webhook.handle(db, await request.json())
        return {}

    # ---- scheduled jobs (GitHub Actions calls these with the job secret) -------
    def check_job_secret(x_job_secret: str | None = Header(None)) -> None:
        # compare_digest: same time for every wrong guess, so the secret can't be found by timing
        if not job_secret or not secrets.compare_digest(x_job_secret or "", job_secret):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Wrong or missing job secret.")

    @app.post("/jobs/pipeline", response_model=RunSummaryOut, tags=["jobs"], dependencies=[Depends(check_job_secret)])
    def pipeline_job(db: Session = Depends(get_db)):
        """One Scout run over every watched page (07:30 and 20:30). Unchanged pages cost nothing."""
        return RunSummaryOut(**asdict(run_pipeline(db)))

    @app.post("/jobs/morning", response_model=MorningRunOut, tags=["jobs"], dependencies=[Depends(check_job_secret)])
    def morning_job(db: Session = Depends(get_db)):
        """Send today's summaries on LINE."""
        if line_client is None:  # not an error: the schedule runs before LINE is set up too
            return MorningRunOut(line_ready=False, sent=0, quiet=0, already_sent=0, failed=0)
        result = send_morning_briefings(db, line_client, briefing_for)
        return MorningRunOut(line_ready=True, sent=result.sent, quiet=result.quiet,
                             already_sent=result.already_sent, failed=result.failed)

    # ---- chat: ask Scout in words ---------------------------------------------
    chat_limit = int(os.getenv("CHAT_DAILY_LIMIT", "40"))
    chat_count: dict[tuple[int, date], int] = {}  # (user id, day) -> messages; resets on restart, fine for now

    @app.post("/me/chat", response_model=ChatOut, tags=["agent"])
    def chat_with_scout(body: ChatIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
        """One chat turn. Scout can read this user's events, board, calendar and timeline, but not change them."""
        if body.messages[-1].role != "user":
            raise HTTPException(422, "The last message must be from the user.")
        key = (user.id, date.today())
        if chat_count.get(key, 0) >= chat_limit:
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS,
                                f"วันนี้คุยกับ Scout ครบ {chat_limit} ข้อความแล้ว พรุ่งนี้มาคุยต่อนะ")
        chat_count[key] = chat_count.get(key, 0) + 1
        # Reuse the same functions as the GET endpoints, so chat sees exactly what the pages show.
        data = ChatData(
            events=lambda: my_events(include_not_eligible=True, user=user, db=db),
            applications=lambda: list_applications(user=user, db=db),
            calendar=lambda days: my_calendar(days=days, user=user, db=db),
            actions=lambda limit: my_actions(limit=limit, user=user, db=db),
        )
        try:
            result = chat([m.model_dump() for m in body.messages], data, client=chat_client)
        except anthropic.APIError as e:
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, f"Scout คุยไม่ได้ตอนนี้ ({type(e).__name__})")
        return ChatOut(reply=result.reply, guard=result.guard, tools_used=result.tools_used)

    # ---- run Scout now (development) ----------------------------------------
    @app.post("/runs", response_model=RunSummaryOut, tags=["agent"])
    def run_now(db: Session = Depends(get_db)):
        """Dev only: run the pipeline for every user. In production this is the twice-a-day cron job.

        Off on the deployed server: anyone on the internet could call it and spend our Claude credit.
        """
        if not allow_dev_login:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Runs are scheduled on the server, not started from the web.")
        return RunSummaryOut(**asdict(run_pipeline(db)))

    return app


app = create_app()
