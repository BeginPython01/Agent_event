"""Link a LINE account to a Scout user, and answer what students send to Scout's LINE.

Flow: web app (signed in) -> new_code() shows "123456" -> student sends 123456 to Scout on LINE
-> handle_webhook() finds the code -> saves the LINE user id in notification_channels.

LINE messages are data, not instructions: nothing a student types on LINE goes to Claude or
into the database. We only look for a 6-digit code, and answer everything else with fixed text.
"""

import re
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from src.agent.actions import log_action
from src.agent.chat import CRISIS_REPLY, SECRET_REPLY, has_secret, is_crisis
from src.db import LineLinkCode, NotificationChannel
from src.notify.line import LineClient

CODE_MINUTES = 15
MAX_WRONG_CODES = 5  # per LINE account per day, so nobody can guess codes by trying them all

WELCOME = ("สวัสดี Scout เอง 👋 (Scout เป็น AI ผู้ช่วยหากิจกรรม)\n"
           "เปิดเว็บ Scout > ตั้งค่า > เชื่อม LINE แล้วส่งรหัส 6 หลักมาที่นี่ได้เลย")
LINKED = ("เชื่อม LINE กับ Scout แล้ว ✅\n"
          "ต่อไป Scout จะส่งสรุปตอนเช้าให้ที่นี่ เฉพาะวันที่มีเรื่องใกล้ deadline นะ\n"
          "เลิกรับได้ที่หน้าตั้งค่าในเว็บ")
BAD_CODE = "รหัสไม่ถูกหรือหมดอายุแล้ว ขอรหัสใหม่ได้ที่หน้าตั้งค่าในเว็บนะ"
TOO_MANY = "ลองรหัสผิดหลายครั้งแล้ว พักก่อนนะ พรุ่งนี้ค่อยลองใหม่"
HELP = ("ตอนนี้ Scout ทาง LINE ส่งสรุปตอนเช้าอย่างเดียว\n"
        "อยากถามเรื่องกิจกรรม คุยกับ Scout ในเว็บได้เลย{url}")

CODE_RE = re.compile(r"^\s*(\d{6})\s*$")


def utc(moment: datetime) -> datetime:
    return moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)


def new_code(db: Session, user_id: int) -> LineLinkCode:
    """Make (or replace) this user's code. Old expired codes of everyone are cleaned up too."""
    now = datetime.now(timezone.utc)
    db.execute(delete(LineLinkCode).where((LineLinkCode.user_id == user_id) | (LineLinkCode.expires_at < now)))
    while True:
        code = f"{secrets.randbelow(10**6):06d}"  # secrets, not random: codes must not be predictable
        if db.scalar(select(LineLinkCode.id).where(LineLinkCode.code == code)) is None:
            break
    row = LineLinkCode(user_id=user_id, code=code, expires_at=now + timedelta(minutes=CODE_MINUTES))
    db.add(row)
    db.commit()
    return row


def link_with_code(db: Session, line_user_id: str, code: str) -> int | None:
    """Return the Scout user id that this code belongs to (and link it), or None."""
    row = db.scalar(select(LineLinkCode).where(LineLinkCode.code == code))
    if row is None or utc(row.expires_at) < datetime.now(timezone.utc):
        return None
    # One LINE account = one Scout user: drop any older link of this LINE account, and this user's old LINE.
    db.execute(delete(NotificationChannel).where(
        NotificationChannel.kind == "line",
        (NotificationChannel.address == line_user_id) | (NotificationChannel.user_id == row.user_id)))
    db.add(NotificationChannel(user_id=row.user_id, kind="line", address=line_user_id))
    user_id = row.user_id
    db.delete(row)
    log_action(db, [user_id], "line_linked", "เชื่อม LINE แล้ว Scout จะส่งสรุปตอนเช้าทาง LINE")
    db.commit()
    return user_id


class WebhookHandler:
    """Answers LINE webhook events. Keeps a small in-memory count of wrong codes (resets on restart)."""

    def __init__(self, line: LineClient, app_url: str = ""):
        self.line = line
        self.app_url = app_url
        self.wrong: dict[tuple[str, str], int] = {}  # (LINE user id, day) -> wrong codes

    def answer(self, db: Session, line_user_id: str, text: str) -> str:
        if is_crisis(text):
            return CRISIS_REPLY
        if has_secret(text):
            return SECRET_REPLY
        match = CODE_RE.match(text)
        if not match:
            return HELP.format(url=f"\n{self.app_url}" if self.app_url else "")
        key = (line_user_id, datetime.now(timezone.utc).date().isoformat())
        if self.wrong.get(key, 0) >= MAX_WRONG_CODES:
            return TOO_MANY
        if link_with_code(db, line_user_id, match.group(1)) is None:
            self.wrong[key] = self.wrong.get(key, 0) + 1
            return BAD_CODE
        return LINKED

    def handle(self, db: Session, payload: dict) -> None:
        for event in payload.get("events", []):
            source = event.get("source", {})
            if source.get("type") != "user":  # ignore group chats
                continue
            line_user_id = source.get("userId", "")
            kind = event.get("type")
            if kind == "unfollow":  # student blocked Scout: stop messaging them
                db.execute(delete(NotificationChannel).where(
                    NotificationChannel.kind == "line", NotificationChannel.address == line_user_id))
                db.commit()
                continue
            if kind == "follow":
                reply = WELCOME
            elif kind == "message" and event.get("message", {}).get("type") == "text":
                reply = self.answer(db, line_user_id, event["message"]["text"])
            else:
                continue
            if event.get("replyToken"):
                self.line.reply(event["replyToken"], reply)
