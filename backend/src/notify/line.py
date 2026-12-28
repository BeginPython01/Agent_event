"""Talk to LINE (LINE Official Account + Messaging API).

Only two things leave Scout:
- push(): send a text to one linked student (used for the morning summary; counts toward the free 200/month)
- reply(): answer a message the student just sent (free, needs the reply token LINE gave us)

And one thing comes in: the webhook. LINE signs every webhook body with our channel secret,
so verify_signature() lets us ignore anything that didn't really come from LINE.

Why plain `requests` and not the LINE SDK: we use 2 endpoints, so one small file is easier
to read than a big dependency.
"""

import base64
import hashlib
import hmac
import os

import requests

API = "https://api.line.me/v2/bot/message"
MAX_TEXT = 5000  # LINE's limit for one text message


class LineError(Exception):
    pass


def verify_signature(body: bytes, signature: str | None, channel_secret: str) -> bool:
    """True if `signature` (X-Line-Signature header) matches HMAC-SHA256(secret, body), base64."""
    if not signature or not channel_secret:
        return False
    expected = base64.b64encode(hmac.new(channel_secret.encode(), body, hashlib.sha256).digest()).decode()
    # compare_digest: takes the same time whether the first or last character is wrong (no timing hints)
    return hmac.compare_digest(expected, signature)


class LineClient:
    def __init__(self, access_token: str, session=None):
        self.access_token = access_token
        self.http = session or requests.Session()

    def _post(self, path: str, payload: dict) -> None:
        r = self.http.post(f"{API}/{path}", json=payload, timeout=15,
                           headers={"Authorization": f"Bearer {self.access_token}"})
        if r.status_code != 200:
            # Don't put the response body in the error: it can echo the token or user ids into logs.
            raise LineError(f"LINE {path} failed with HTTP {r.status_code}")

    def push(self, to: str, text: str) -> None:
        self._post("push", {"to": to, "messages": [{"type": "text", "text": text[:MAX_TEXT]}]})

    def reply(self, reply_token: str, text: str) -> None:
        self._post("reply", {"replyToken": reply_token, "messages": [{"type": "text", "text": text[:MAX_TEXT]}]})


def line_from_env() -> LineClient | None:
    """A real client when LINE_CHANNEL_ACCESS_TOKEN is set, else None (LINE features turn off)."""
    token = os.getenv("LINE_CHANNEL_ACCESS_TOKEN", "").strip()
    return LineClient(token) if token else None
