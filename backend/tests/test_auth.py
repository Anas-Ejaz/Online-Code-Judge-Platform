from collections.abc import Generator
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import Settings, get_settings
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import User, UserRole


@pytest.fixture()
def auth_db() -> Generator[Session, None, None]:
    """Create an isolated in-memory SQLite database for auth tests."""
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def _enable_fk(dbapi_conn, _conn_record) -> None:
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    with TestingSessionLocal() as session:
        yield session


@pytest.fixture()
def client(
    auth_db: Session,
    monkeypatch: pytest.MonkeyPatch,
) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the test DB and test SECRET_KEY."""
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("SECRET_KEY", "test-secret-key-for-jwt-signing")
    get_settings.cache_clear()

    def _override_get_db() -> Generator[Session, None, None]:
        yield auth_db

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    get_settings.cache_clear()


@pytest.fixture()
def active_user(auth_db: Session) -> User:
    """Create an active student user with an Argon2-hashed password."""
    user = User(
        email="student@example.com",
        full_name="Test Student",
        role=UserRole.STUDENT,
        password_hash=hash_password("correct-password-123"),
        is_active=True,
    )
    auth_db.add(user)
    auth_db.commit()
    auth_db.refresh(user)
    return user


def test_login_me_and_logout_success(
    client: TestClient,
    active_user: User,
) -> None:
    """Valid login sets an httpOnly SameSite=Lax JWT cookie, /auth/me works, /auth/logout clears it."""
    login_resp = client.post(
        "/auth/login",
        json={"email": active_user.email, "password": "correct-password-123"},
    )
    assert login_resp.status_code == 200
    body = login_resp.json()
    assert body["email"] == active_user.email
    assert body["role"] == "student"

    set_cookie = login_resp.headers.get("set-cookie", "")
    assert "access_token=" in set_cookie
    assert "HttpOnly" in set_cookie
    assert "SameSite=lax" in set_cookie.lower().replace("samesite=lax", "SameSite=lax")
    assert "Secure" not in set_cookie

    me_resp = client.get("/auth/me")
    assert me_resp.status_code == 200
    assert me_resp.json()["id"] == active_user.id

    logout_resp = client.post("/auth/logout")
    assert logout_resp.status_code == 200

    me_after_logout = client.get("/auth/me")
    assert me_after_logout.status_code == 401


def test_login_cookie_is_secure_in_production(
    auth_db: Session,
    active_user: User,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Cookie has Secure flag when APP_ENV is production."""
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SECRET_KEY", "prod-secret-key")
    get_settings.cache_clear()

    def _override_get_db() -> Generator[Session, None, None]:
        yield auth_db

    app.dependency_overrides[get_db] = _override_get_db
    try:
        with TestClient(app) as prod_client:
            resp = prod_client.post(
                "/auth/login",
                json={"email": active_user.email, "password": "correct-password-123"},
            )
            assert resp.status_code == 200
            set_cookie = resp.headers.get("set-cookie", "")
            assert "HttpOnly" in set_cookie
            assert "Secure" in set_cookie
    finally:
        app.dependency_overrides.clear()
        get_settings.cache_clear()


def test_wrong_password_and_wrong_email_share_generic_error(
    client: TestClient,
    auth_db: Session,
    active_user: User,
) -> None:
    """Wrong email and wrong password return the exact same 401 error message."""
    wrong_email_resp = client.post(
        "/auth/login",
        json={"email": "nobody@example.com", "password": "correct-password-123"},
    )
    wrong_password_resp = client.post(
        "/auth/login",
        json={"email": active_user.email, "password": "wrong-password"},
    )

    assert wrong_email_resp.status_code == 401
    assert wrong_password_resp.status_code == 401
    assert wrong_email_resp.json() == wrong_password_resp.json()

    auth_db.refresh(active_user)
    assert active_user.failed_login_attempts == 1
    assert active_user.locked_until is None


def test_account_lockout_after_five_failed_attempts(
    client: TestClient,
    auth_db: Session,
    active_user: User,
) -> None:
    """5 failed attempts lock the account for 15 minutes; valid login succeeds after expiry."""
    for attempt in range(1, 6):
        resp = client.post(
            "/auth/login",
            json={"email": active_user.email, "password": "bad-password"},
        )
        assert resp.status_code == 401
        auth_db.refresh(active_user)
        assert active_user.failed_login_attempts == attempt

    assert active_user.locked_until is not None
    locked_until = active_user.locked_until
    if locked_until.tzinfo is None:
        locked_until = locked_until.replace(tzinfo=UTC)
    remaining = locked_until - datetime.now(UTC)
    assert timedelta(minutes=14) < remaining <= timedelta(minutes=15)

    # Even with the correct password, login is blocked while locked.
    blocked_resp = client.post(
        "/auth/login",
        json={"email": active_user.email, "password": "correct-password-123"},
    )
    assert blocked_resp.status_code == 423

    # Once lockout expires, valid login succeeds and resets counters.
    active_user.locked_until = datetime.now(UTC) - timedelta(seconds=1)
    auth_db.commit()

    recovered_resp = client.post(
        "/auth/login",
        json={"email": active_user.email, "password": "correct-password-123"},
    )
    assert recovered_resp.status_code == 200
    auth_db.refresh(active_user)
    assert active_user.failed_login_attempts == 0
    assert active_user.locked_until is None


def test_production_refuses_to_start_without_secret_key(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """App and Settings refuse to start in production when SECRET_KEY is empty."""
    with pytest.raises(ValidationError):
        Settings(app_env="production", secret_key="")

    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SECRET_KEY", "")
    get_settings.cache_clear()
    try:
        with pytest.raises(ValueError, match="SECRET_KEY"):
            with TestClient(app):
                pass
    finally:
        get_settings.cache_clear()
