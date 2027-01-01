"""Tests for src/keep_awake.py (no real network, no waiting 10 minutes)."""

from types import SimpleNamespace

import requests

from src import keep_awake


def test_off_without_a_public_url(monkeypatch):
    monkeypatch.delenv("RENDER_EXTERNAL_URL", raising=False)
    monkeypatch.delenv("KEEP_AWAKE_URL", raising=False)
    assert keep_awake.keep_awake_url() is None  # laptop / tests: nothing to ping


def test_uses_render_url(monkeypatch):
    monkeypatch.delenv("KEEP_AWAKE_URL", raising=False)
    monkeypatch.setenv("RENDER_EXTERNAL_URL", "https://scout.example.onrender.com/")
    assert keep_awake.keep_awake_url() == "https://scout.example.onrender.com/health"


def test_can_be_turned_off(monkeypatch):
    monkeypatch.setenv("RENDER_EXTERNAL_URL", "https://scout.example.onrender.com")
    monkeypatch.setenv("KEEP_AWAKE", "0")
    assert keep_awake.keep_awake_url() is None


def test_ping_ok_and_failure_never_raises():
    ok = keep_awake.ping_once("https://x/health", get=lambda url, timeout: SimpleNamespace(status_code=200))
    assert ok is True

    def broken(url, timeout):
        raise requests.ConnectionError("no internet")

    assert keep_awake.ping_once("https://x/health", get=broken) is False


def test_starts_only_once(monkeypatch):
    monkeypatch.setenv("RENDER_EXTERNAL_URL", "https://scout.example.onrender.com")
    monkeypatch.delenv("KEEP_AWAKE", raising=False)
    monkeypatch.setattr(keep_awake, "_started", False)
    started = []
    monkeypatch.setattr(keep_awake.threading, "Thread",
                        lambda **kw: SimpleNamespace(start=lambda: started.append(kw["args"][0])))

    assert keep_awake.start_keep_awake() is not None
    assert keep_awake.start_keep_awake() is None  # the app may be built twice: still one pinger
    assert started == ["https://scout.example.onrender.com/health"]
