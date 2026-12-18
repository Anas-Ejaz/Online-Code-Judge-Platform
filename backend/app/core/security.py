from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

ALGORITHM = "HS256"

_password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Hash a plaintext password using Argon2."""
    return _password_hasher.hash(password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against an Argon2 hash."""
    try:
        return _password_hasher.verify(password_hash, plain_password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def _require_secret_key(secret_key: str | None) -> str:
    """Ensure a non-empty SECRET_KEY is available before signing or verifying JWTs."""
    if not secret_key or not secret_key.strip():
        raise RuntimeError("SECRET_KEY is not configured.")
    return secret_key


def create_access_token(
    *,
    user_id: int,
    role: str,
    secret_key: str | None,
    expires_minutes: int = 60,
) -> str:
    """Create a signed JWT access token with an expiration claim."""
    key = _require_secret_key(secret_key)
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=expires_minutes),
    }
    return jwt.encode(payload, key, algorithm=ALGORITHM)


def decode_access_token(token: str, secret_key: str | None) -> dict[str, Any]:
    """Decode and validate a signed JWT access token."""
    key = _require_secret_key(secret_key)
    return jwt.decode(token, key, algorithms=[ALGORITHM])
