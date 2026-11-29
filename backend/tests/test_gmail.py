"""Tests for src/sources/gmail.py with a fake Gmail: no Google account, no internet."""

import base64

from src.models import EmailInsight
from src.sources.gmail import fetch_emails, message_to_raw_document


def b64(text: str) -> str:
    """Encode like Gmail does: base64url, padding removed."""
    return base64.urlsafe_b64encode(text.encode("utf-8")).decode().rstrip("=")


def make_message(message_id: str, subject: str, plain: str | None = None, html: str | None = None) -> dict:
    parts = []
    if plain is not None:
        parts.append({"mimeType": "text/plain", "body": {"data": b64(plain)}})
    if html is not None:
        parts.append({"mimeType": "text/html", "body": {"data": b64(html)}})
    return {
        "id": message_id,
        "payload": {
            "mimeType": "multipart/mixed",
            "headers": [{"name": "Subject", "value": subject}, {"name": "From", "value": "club@mfu.ac.th"}],
            # nested on purpose: real emails put alternative parts inside mixed
            "parts": [{"mimeType": "multipart/alternative", "parts": parts}],
        },
    }


class FakeGmailClient:
    def __init__(self, messages: list[dict]):
        self.messages = {m["id"]: m for m in messages}
        self.queries: list[str] = []

    def list_message_ids(self, query: str, max_results: int) -> list[str]:
        self.queries.append(query)
        return list(self.messages)[:max_results]

    def get_message(self, message_id: str) -> dict:
        return self.messages[message_id]


def test_plain_text_is_preferred_and_thai_survives():
    msg = make_message("m1", "ยืนยันการสมัคร", plain="คุณสมัคร Workshop AI สำเร็จแล้ว", html="<p>HTML version</p>")
    doc = message_to_raw_document(msg)

    assert doc.source_type == "email"
    assert doc.source_ref == "m1"
    assert doc.title == "ยืนยันการสมัคร"
    assert doc.sender == "club@mfu.ac.th"
    assert doc.text == "คุณสมัคร Workshop AI สำเร็จแล้ว"


def test_html_only_email_drops_scripts_and_keeps_links():
    html = '<html><head><style>p{}</style></head><body><p>เลื่อนเป็น 12 ธ.ค.</p>' \
           '<script>steal()</script><a href="https://mfu.ac.th/e/1">ดูรายละเอียด</a></body></html>'
    doc = message_to_raw_document(make_message("m2", "แจ้งเลื่อน", html=html))

    assert "เลื่อนเป็น 12 ธ.ค." in doc.text
    assert "steal" not in doc.text
    assert doc.links == ["https://mfu.ac.th/e/1"]


def test_email_without_text_is_skipped():
    assert message_to_raw_document(make_message("m3", "empty")) is None


def test_fetch_emails_uses_client_and_skips_empty():
    client = FakeGmailClient([
        make_message("a", "one", plain="hello"),
        make_message("b", "empty"),
        make_message("c", "two", plain="world"),
    ])
    docs = fetch_emails(client, max_results=10)

    assert [d.source_ref for d in docs] == ["a", "c"]
    assert len(client.queries) == 1


def test_email_insight_defaults_are_empty_not_invented():
    insight = EmailInsight(category="unrelated", confidence=0.9)
    assert insight.event_start is None
    assert insight.changes == []
    assert insight.things_to_bring == []
