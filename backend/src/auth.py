"""Check who is calling the API, using the login token from Supabase.

How Google login works in Scout:
1. The web app sends the user to Google through Supabase.
2. Supabase gives the web app a signed token (a JWT) that says "this is user <sub>".
3. The web app sends that token to us in the `Authorization: Bearer <token>` header.
4. Here we check the signature with Supabase's PUBLIC keys (JWKS). If someone edits
   the token, the signature no longer matches and we refuse it.

We only need public keys, so no Supabase secret ever lives in this backend.
"""

import os

import jwt


class InvalidToken(Exception):
    """The token is missing, expired, edited, or not from our Supabase project."""


class SupabaseVerifier:
    def __init__(self, supabase_url: str):
        base = supabase_url.rstrip("/")
        self.issuer = f"{base}/auth/v1"
        # PyJWKClient downloads the public keys once and caches them.
        self.jwks = jwt.PyJWKClient(f"{self.issuer}/.well-known/jwks.json", cache_keys=True)

    def signing_key(self, token: str):
        return self.jwks.get_signing_key_from_jwt(token).key

    def verify(self, token: str) -> str:
        """Return the Supabase user id ("sub") if the token is valid, else raise InvalidToken."""
        try:
            claims = jwt.decode(
                token,
                self.signing_key(token),
                algorithms=["ES256", "RS256"],  # asymmetric only: never accept "none" or a shared secret
                audience="authenticated",       # Supabase puts this in tokens of signed-in users
                issuer=self.issuer,             # must come from OUR project
            )
        except (jwt.PyJWTError, jwt.PyJWKClientError) as e:
            raise InvalidToken(str(e)) from e
        sub = claims.get("sub")
        if not sub:
            raise InvalidToken("token has no user id")
        return sub


def verifier_from_env() -> SupabaseVerifier | None:
    url = os.getenv("SUPABASE_URL", "").strip()
    return SupabaseVerifier(url) if url else None


def dev_login_from_env(has_verifier: bool) -> bool:
    """Is the old `X-User-Id` header allowed?

    Default: yes only while Supabase is not set up. Set ALLOW_DEV_LOGIN=true to keep it
    on your own computer (e.g. to open user 1's old data); never on the deployed server.
    """
    value = os.getenv("ALLOW_DEV_LOGIN", "").strip().lower()
    if value:
        return value in ("1", "true", "yes")
    return not has_verifier
