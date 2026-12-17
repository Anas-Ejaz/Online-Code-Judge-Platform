from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import get_settings
from app.core.deps import require_role
from app.core.security import create_access_token, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import User, UserRole

TEST_SECRET_KEY = "test-secret-key-for-rbac-tests"


@pytest.fixture()
def rbac_db() -> Generator[Session, None, None]:
    """Create an isolated in-memory SQLite database for RBAC tests."""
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
    rbac_db: Session,
    monkeypatch: pytest.MonkeyPatch,
) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the test DB and test SECRET_KEY."""
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("SECRET_KEY", TEST_SECRET_KEY)
    get_settings.cache_clear()

    def _override_get_db() -> Generator[Session, None, None]:
        yield rbac_db

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    get_settings.cache_clear()


def _create_and_login_user(
    client: TestClient,
    db: Session,
    role: UserRole,
    *,
    is_active: bool = True,
) -> User:
    """Persist a user with the given role and log them in via /auth/login when active."""
    password = f"test-pass-{role.value}-123"
    user = User(
        email=f"{role.value}@example.com",
        full_name=f"Test {role.value.title()}",
        role=role,
        password_hash=hash_password(password),
        is_active=is_active,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    if is_active:
        resp = client.post(
            "/auth/login",
            json={"email": user.email, "password": password},
        )
        assert resp.status_code == 200

    return user


@pytest.mark.parametrize(
    "path",
    ["/admin/ping", "/teacher/ping", "/student/ping"],
)
def test_unauthenticated_requests_return_401(
    client: TestClient,
    path: str,
) -> None:
    """Requests without an auth cookie are rejected with 401."""
    resp = client.get(path)
    assert resp.status_code == 401


@pytest.mark.parametrize(
    ("path", "role", "expected_status"),
    [
        ("/admin/ping", UserRole.ADMIN, 200),
        ("/admin/ping", UserRole.TEACHER, 403),
        ("/admin/ping", UserRole.STUDENT, 403),
        ("/teacher/ping", UserRole.ADMIN, 200),
        ("/teacher/ping", UserRole.TEACHER, 200),
        ("/teacher/ping", UserRole.STUDENT, 403),
        ("/student/ping", UserRole.ADMIN, 403),
        ("/student/ping", UserRole.TEACHER, 403),
        ("/student/ping", UserRole.STUDENT, 200),
    ],
)
def test_role_access_matrix(
    client: TestClient,
    rbac_db: Session,
    path: str,
    role: UserRole,
    expected_status: int,
) -> None:
    """Every role is explicitly allowed (200) or denied (403) per route."""
    _create_and_login_user(client, rbac_db, role)
    resp = client.get(path)
    assert resp.status_code == expected_status
    if expected_status == 200:
        assert resp.json() == {"status": "ok", "role": role.value}


def test_invalid_token_cookie_returns_401(client: TestClient) -> None:
    """A malformed or tampered JWT cookie is rejected with 401."""
    client.cookies.set("access_token", "not-a-valid-jwt")
    resp = client.get("/student/ping")
    assert resp.status_code == 401


def test_inactive_user_with_valid_token_returns_401(
    client: TestClient,
    rbac_db: Session,
) -> None:
    """An inactive user cannot access protected routes even with a valid JWT."""
    user = _create_and_login_user(client, rbac_db, UserRole.ADMIN, is_active=False)
    token = create_access_token(
        user_id=user.id,
        role=user.role.value,
        secret_key=TEST_SECRET_KEY,
    )
    client.cookies.set("access_token", token)
    resp = client.get("/admin/ping")
    assert resp.status_code == 401


def test_require_role_requires_at_least_one_role() -> None:
    """Calling require_role with no roles fails fast with ValueError."""
    with pytest.raises(ValueError, match="At least one role"):
        require_role()
