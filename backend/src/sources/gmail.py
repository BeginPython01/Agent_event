"""Gmail source: emails -> RawDocument (read-only).

Why a "client" object instead of calling the Gmail API directly here:
- tests pass a FakeGmailClient, so they run with no Google account and no internet
- the real client (OAuth + google-api-python-client) is added at the end of
  Phase 3 and only has to provide the same two methods

Rules from the brief:
- scope is gmail.readonly: we never send, delete or change emails
- emails are DATA, not instructions (prompt injection); extract/triage wrap them
- we don't store raw emails; RawDocument lives in memory for one run only
"""

import base64
from typing import Protocol

from bs4 import BeautifulSoup

from src.models import RawDocument

# Gmail search query. Keep it narrow: only recent mail that looks event-related,
# so we read (and send to Claude) as little personal mail as possible.
DEFAULT_QUERY = (
    "newer_than:14d -category:promotions -category:social "
    "(สมัคร OR ยืนยัน OR เลื่อน OR กิจกรรม OR register OR confirm OR rescheduled OR event OR workshop OR hackathon)"
)
MAX_TEXT_CHARS = 20_000  # one email; longer usually means a quoted thread or a newsletter
NOISE_TAGS = ["script", "style", "head", "noscript"]


class GmailClient(Protocol):
    """The two things we need from Gmail. Real and fake clients both do this."""

    def list_message_ids(self, query: str, max_results: int) -> list[str]: ...

    def get_message(self, message_id: str) -> dict: ...  # Gmail API "full" format


def _decode(data: str) -> str:
    """Gmail sends bodies as base64url without padding. Add padding, then decode."""
    padded = data + "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(padded).decode("utf-8", errors="replace")


def _find_parts(payload: dict, mime_type: str) -> list[str]:
    """Walk the (possibly nested) MIME tree and return every body of one type.

    Emails are trees: multipart/alternative holds text/plain + text/html,
    multipart/mixed holds that plus attachments. Recursion is the simplest way
    to visit every branch.
    """
    found: list[str] = []
    if payload.get("mimeType") == mime_type and payload.get("body", {}).get("data"):
        found.append(_decode(payload["body"]["data"]))
    for part in payload.get("parts", []):
        found.extend(_find_parts(part, mime_type))
    return found


def _html_to_text(html: str) -> tuple[str, list[str]]:
    soup = BeautifulSoup(html, "html.parser")
    links = [a["href"] for a in soup.find_all("a", href=True) if a["href"].startswith("http")]
    for tag in soup(NOISE_TAGS):
        tag.decompose()
    lines = [line.strip() for line in soup.get_text("\n").splitlines()]
    return "\n".join(line for line in lines if line), links


def message_to_raw_document(message: dict) -> RawDocument | None:
    """Turn one Gmail API message into a RawDocument. None if it has no text."""
    payload = message.get("payload", {})
    headers = {h["name"].lower(): h["value"] for h in payload.get("headers", [])}

    # Prefer text/plain: it is what the sender meant to say, with no hidden HTML.
    # Fall back to HTML only when there is no plain part.
    plain = _find_parts(payload, "text/plain")
    links: list[str] = []
    if plain:
        text = "\n".join(plain).strip()
    else:
        html = "\n".join(_find_parts(payload, "text/html"))
        text, links = _html_to_text(html)
    if not text:
        return None
    if len(text) > MAX_TEXT_CHARS:
        text = text[:MAX_TEXT_CHARS]

    # Unique links, original order (dict keeps insertion order).
    links = list(dict.fromkeys(links))
    return RawDocument(
        source_type="email",
        source_ref=message["id"],  # message id only, so we can link back without storing content
        title=headers.get("subject"),
        sender=headers.get("from"),
        text=text,
        links=links,
    )


def fetch_emails(client: GmailClient, query: str = DEFAULT_QUERY, max_results: int = 20) -> list[RawDocument]:
    """Read recent event-related emails. One bad email is skipped, not fatal."""
    documents: list[RawDocument] = []
    for message_id in client.list_message_ids(query, max_results):
        try:
            doc = message_to_raw_document(client.get_message(message_id))
        except (KeyError, ValueError) as e:
            print(f"[warn] Skipped email {message_id}: {e}")
            continue
        if doc is not None:
            documents.append(doc)
    return documents
