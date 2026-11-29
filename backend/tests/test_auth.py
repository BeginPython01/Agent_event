"""Google login through Supabase: the backend must accept real tokens and refuse fake ones.

We make our own key pair here and sign tokens with it, so no real Supabase is needed.
"""

from datetime import datetime, timedelta, timezone

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient

from src.api.app import create_app
from src.auth import SupabaseVerifier

URL = "https://example.supabase.co"
PRIVATE_KEY = ec.generate_private_key(ec.SECP256R1())


class LocalVerifier(SupabaseVerifier):
    """Same checks as production, but the public key comes from our test key, not the internet."""

    def signing_key(self, token):
        return PRIVATE_KEY.public_key()


def make_token(sub="google-user-1", key=PRIVATE_KEY, issuer=f"{URL}/auth/v1",
               audience="authenticated", expires_in=3600) -> str:
    now = datetime.now(timezone.utc)
    claims = {"sub": sub, "iss": issuer, "aud": audience, "iat": now, "exp": now + timedelta(seconds=expires_in)}
    return jwt.encode(claims, key, algorithm="ES256")


def bearer(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def client(tmp_path):
    app = create_app(f"sqlite:///{tmp_path / 'auth.db'}", verifier=LocalVerifier(URL), allow_dev_login=False)
    return TestClient(app)


def test_first_sign_in_creates_user_and_reuses_it(client):
    token = make_token()
    first = client.put("/me/profile", headers=bearer(token), json={"major": "SE", "interests": []})
    assert first.status_code == 200
    # Same Google account again -> same Scout user (the profile is still there).
    again = client.get("/me/profile", headers=bearer(make_token()))
    assert again.json()["major"] == "SE"
    # A different Google account gets its own, empty user.
    other = client.get("/me/profile", headers=bearer(make_token(sub="google-user-2")))
    assert other.json()["major"] is None


@pytest.mark.parametrize("token", [
    make_token(expires_in=-60),                                 # expired
    make_token(issuer="https://evil.supabase.co/auth/v1"),     # another project
    make_token(audience="anon"),                               # not a signed-in user
    make_token(key=ec.generate_private_key(ec.SECP256R1())),   # signed by someone else
    "not-a-token",
])
def test_bad_tokens_are_refused(client, token):
    assert client.get("/me/profile", headers=bearer(token)).status_code == 401


def test_dev_login_is_off_when_supabase_is_on(client):
    assert client.get("/me/profile", headers={"X-User-Id": "1"}).status_code == 401
    assert client.post("/users").status_code == 403
    assert client.post("/runs").status_code == 403  # nobody can spend our Claude credit
    assert client.get("/me/profile").status_code == 401


def test_delete_me_removes_login_link(client):
    token = make_token(sub="leaver")
    client.put("/me/profile", headers=bearer(token), json={"major": "SE", "interests": []})
    assert client.delete("/me", headers=bearer(token)).status_code == 204
    # Signing in again starts fresh: the old profile is gone.
    assert client.get("/me/profile", headers=bearer(token)).json()["major"] is None


def test_me_returns_user_id_for_email_run(client):
    token = make_token(sub="who")
    assert isinstance(client.get("/me", headers=bearer(token)).json()["id"], int)
