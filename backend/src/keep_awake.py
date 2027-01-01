"""Keep Render's free server awake by asking our own /health every 10 minutes.

Why: Render's free plan puts the server to sleep after 15 minutes with no visitors,
and the next visitor then waits about a minute. A request every 10 minutes means it
never gets to 15 quiet minutes.

Why from inside the server (and not cron-job.org): it needs no account or key
anywhere else, and it starts by itself on every deploy.

Limits (see docs/deploy.md):
- If the server does fall asleep (a restart, a failed deploy), it can't wake itself:
  the 07:30 / 20:30 GitHub run, or any visitor, wakes it, and the pings start again.
- Awake all month uses about 744 of Render's 750 free hours.

On by itself only on Render, which sets RENDER_EXTERNAL_URL. Set KEEP_AWAKE=0 to turn it off.
"""

import logging
import os
import threading
import time
from collections.abc import Callable

import requests

INTERVAL_SECONDS = 10 * 60  # under Render's 15 quiet minutes, with room to spare
logger = logging.getLogger(__name__)
_started = False  # one pinger per process, even if the app is built twice


def keep_awake_url() -> str | None:
    """The /health address to ping, or None when keep-awake should not run."""
    if os.getenv("KEEP_AWAKE", "1").strip() == "0":
        return None
    base = os.getenv("KEEP_AWAKE_URL") or os.getenv("RENDER_EXTERNAL_URL")  # Render sets the second one
    if not base:
        return None  # a laptop or the tests: nothing to keep awake
    return base.rstrip("/") + "/health"


def ping_once(url: str, get: Callable = requests.get) -> bool:
    """Ask /health once. Never raises: a failed ping must not crash the server."""
    try:
        return get(url, timeout=30).status_code == 200
    except requests.RequestException as e:
        logger.warning("keep-awake ping failed: %s", e)
        return False


def _loop(url: str) -> None:
    while True:
        time.sleep(INTERVAL_SECONDS)  # wait first: the server was just visited, that's why it's up
        ping_once(url)


def start_keep_awake() -> threading.Thread | None:
    """Start the pinger in the background. Returns None when it isn't needed or already runs."""
    global _started
    url = keep_awake_url()
    if url is None or _started:
        return None
    _started = True
    # daemon: the thread never stops the server from shutting down or redeploying
    thread = threading.Thread(target=_loop, args=(url,), name="keep-awake", daemon=True)
    thread.start()
    logger.info("keep-awake: pinging %s every %d min", url, INTERVAL_SECONDS // 60)
    return thread
