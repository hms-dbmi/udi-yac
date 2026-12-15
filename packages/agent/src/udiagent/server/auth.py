"""JWT authentication for the UDIAgent server.

Two mutually exclusive modes:

* **Shared secret** (`JWT_SECRET_KEY`) — the server signs and verifies its own
  tokens. Standalone deployments.
* **External JWKS** (`JWT_JWKS_URL` + `JWT_AUDIENCE`) — tokens are issued by a
  host portal's identity provider (Keycloak, Globus, Auth0, Entra) and verified
  against its published keys.

In JWKS mode the token can reach us two ways, and this module does not care
which: either the host page holds it and the embedded chat forwards it via its
``authToken`` config, or the host's own backend holds it and attaches the
header while proxying our endpoints. The second is the only option for portals
that deliberately keep the token server-side, so the browser sends no
``Authorization`` header at all and the proxy supplies it.

The verified payload also carries the raw compact token under
``RAW_TOKEN_CLAIM``, so a query backend configured for JWT passthrough can
forward it to the database and let *that* authenticate the user (see
``udiagent/query/README.md``). Handlers that never touch a database simply
ignore the extra key.
"""

import time

from fastapi import Header, HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# How long a fetched key set is reused before being refreshed.
_JWKS_TTL_SECONDS = 300
# A token whose `kid` isn't in the cached key set triggers an early refresh —
# an identity provider may rotate without pre-publishing the new key. This is
# the floor between such refreshes, so a stream of unrecognized tokens can't be
# used to hammer the provider.
_JWKS_MIN_REFRESH_SECONDS = 10

# Key under which `verify_jwt` returns the raw compact JWT alongside the decoded
# claims. Namespaced so it cannot collide with a real registered claim.
RAW_TOKEN_CLAIM = "udi:token"


def make_verify_jwt(
    secret_key: str,
    algorithm: str,
    insecure_dev_mode: bool,
    *,
    jwks_url: str = "",
    issuer: str = "",
    audience: str = "",
):
    """Return a FastAPI dependency that verifies JWT tokens.

    In insecure dev mode, verification is skipped entirely.

    Configuration consistency (secret-vs-JWKS exclusivity, the audience
    requirement, the asymmetric-algorithm requirement) is enforced by
    ``ServerConfig``, so every misconfiguration is reported at once at startup
    rather than one at a time from here.
    """
    secret_key = secret_key.strip()
    jwks_url = jwks_url.strip()
    issuer = issuer.strip()
    audience = audience.strip()

    import jwt
    import requests

    cache: dict = {"keys": None, "fetched": 0.0}

    def _knows_kid(kid) -> bool:
        return kid is None or any(key.key_id == kid for key in cache["keys"])

    def _jwks(kid=None):
        now = time.monotonic()
        age = now - cache["fetched"]
        stale = (
            cache["keys"] is None
            or age > _JWKS_TTL_SECONDS
            or (not _knows_kid(kid) and age > _JWKS_MIN_REFRESH_SECONDS)
        )
        if stale:
            try:
                response = requests.get(jwks_url, timeout=10)
                response.raise_for_status()
                keys = jwt.PyJWKSet.from_dict(response.json())
            except (requests.RequestException, jwt.PyJWKSetError):
                # Don't surface the IdP URL in a traceback.
                raise HTTPException(
                    status_code=503, detail="Identity provider unavailable"
                )
            cache["keys"] = keys
            cache["fetched"] = now
        return cache["keys"]

    # Declared only so the OpenAPI spec shows a bearer security scheme. The
    # header itself is read below, where a missing one gets this module's 401;
    # auto_error=False keeps HTTPBearer from answering first with its own.
    bearer = HTTPBearer(auto_error=False, description="A JWT, as `Bearer <token>`.")

    # Defaulted rather than required: a missing header is an authentication
    # failure (401), not a malformed request (422) — and under a proxy that
    # attaches the header itself, the browser has no reason to send a
    # placeholder just to satisfy a required field. Left out of the spec, which
    # shows the security scheme instead.
    def verify_jwt(
        authorization: str = Header(default="", include_in_schema=False),
        _scheme: HTTPAuthorizationCredentials | None = Security(bearer),
    ):
        if insecure_dev_mode:
            return {"dev_mode": True}
        if not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Invalid authorization header")

        token = authorization[len("Bearer "):]

        def decode(key):
            return jwt.decode(
                token,
                key,
                algorithms=[algorithm],
                audience=audience or None,
                issuer=issuer or None,
                # PyJWT rejects an `iat` any amount ahead of our clock, so a
                # fresh IdP token would bounce on clock skew. `exp` and `nbf`
                # still bound the token's validity.
                options={"verify_iat": False},
            )

        try:
            if jwks_url:
                # Unverified only to pick the key; the signature is still
                # checked against it below.
                kid = jwt.get_unverified_header(token).get("kid")
                for key in _jwks(kid):
                    if kid is not None and key.key_id not in (None, kid):
                        continue
                    try:
                        payload = decode(key.key)
                        break
                    # Wrong key, or a key of another type than the algorithm
                    # (PyJWT raises TypeError for that): try the next one.
                    except (jwt.InvalidSignatureError, TypeError):
                        continue
                else:
                    raise jwt.InvalidSignatureError("no key in the set verifies")
            else:
                payload = decode(secret_key)
            # Set AFTER decode so a token carrying a literal "udi:token" claim
            # can't inject a different one. Downstream, the query layer forwards
            # this to StarRocks for per-user database auth (see query/README.md).
            payload[RAW_TOKEN_CLAIM] = token
            return payload
        except jwt.PyJWTError:
            raise HTTPException(status_code=401, detail="Invalid or expired token")

    return verify_jwt
