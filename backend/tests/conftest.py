"""Shared test setup. pytest loads this file before any test."""

import os
import tempfile
import time

# src.api.app builds an app (and a database) when it's imported. Point that at a
# throwaway file so tests never touch the real scout.db.
os.environ["DATABASE_URL"] = "sqlite:///" + os.path.join(tempfile.mkdtemp(), "import-time.db")

# The app works in Thai time (src/api/app.py use_thai_time). Start the tests there too, so "today" can't
# change half way through when an app is created.
os.environ["TZ"] = "Asia/Bangkok"
if hasattr(time, "tzset"):
    time.tzset()

# Login: tests use the dev `X-User-Id` header and never call the real Supabase.
# Set these before load_dotenv() runs, so a SUPABASE_URL in your own .env can't leak in
# (load_dotenv never overwrites a variable that already exists).
os.environ["SUPABASE_URL"] = ""
os.environ["ALLOW_DEV_LOGIN"] = "true"
