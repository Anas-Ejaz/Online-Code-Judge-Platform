from collections.abc import Generator

import pytest
from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import Settings, get_settings
from app.core.security import verify_password
from app.db.base import Base
from app.models import Setting, User, UserRole
from app.seed import (
    DEFAULT_SETTINGS,
    DEMO_STUDENTS,
    DEMO_TEACHERS,
    SeedConfigError,
    main,
    seed_demo,
    seed_essentials,
)


@pytest.fixture()
def seed_db() -> Generator[Session, None, None]:
    """Create an isolated in-memory SQLite database for seed tests."""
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


def test_seed_essentials_creates_admin_and_settings_and_is_idempotent(
    seed_db: Session,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """Running essentials creates admin + default settings once and skips duplicates on rerun."""
    settings = Settings(
        _env_file=None,
        app_env="development",
        admin_email="Admin@Example.com",
        admin_password="super-secret-admin-pass",
    )

    seed_essentials(seed_db, settings)
    first_out = capsys.readouterr().out

    admin = seed_db.scalar(select(User).where(User.email == "admin@example.com"))
    assert admin is not None
    assert admin.role == UserRole.ADMIN
    assert admin.is_active is True
    assert admin.email_verified_at is not None
    assert verify_password("super-secret-admin-pass", admin.password_hash)

    settings_count = seed_db.scalar(select(func.count()).select_from(Setting))
    assert settings_count == len(DEFAULT_SETTINGS)
    assert "created: user admin@example.com (admin)" in first_out
    for key, _, _ in DEFAULT_SETTINGS:
        assert f"created: setting {key}" in first_out

    # Second run must create no duplicates and print skipped
    seed_essentials(seed_db, settings)
    second_out = capsys.readouterr().out

    assert seed_db.scalar(select(func.count()).select_from(User)) == 1
    assert seed_db.scalar(select(func.count()).select_from(Setting)) == len(DEFAULT_SETTINGS)
    assert "skipped: user admin@example.com (already exists)" in second_out
    for key, _, _ in DEFAULT_SETTINGS:
        assert f"skipped: setting {key} (already exists)" in second_out


def test_seed_essentials_requires_admin_in_production(seed_db: Session) -> None:
    """Production essentials must fail clearly if ADMIN_EMAIL or ADMIN_PASSWORD is missing."""
    settings = Settings(
        _env_file=None,
        app_env="production",
        secret_key="prod-secret-key",
        admin_email=None,
        admin_password=None,
    )

    with pytest.raises(SeedConfigError, match="ADMIN_EMAIL and ADMIN_PASSWORD"):
        seed_essentials(seed_db, settings)


def test_seed_essentials_skips_admin_without_default_password_in_dev(
    seed_db: Session,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """Non-production essentials skips admin if env vars are unset and still seeds settings."""
    settings = Settings(
        _env_file=None,
        app_env="development",
        admin_email=None,
        admin_password=None,
    )

    seed_essentials(seed_db, settings)
    out = capsys.readouterr().out

    assert seed_db.scalar(select(func.count()).select_from(User)) == 0
    assert seed_db.scalar(select(func.count()).select_from(Setting)) == len(DEFAULT_SETTINGS)
    assert "skipped: admin user" in out


def test_seed_demo_creates_teachers_and_students_and_is_idempotent(
    seed_db: Session,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """Running demo creates 2 teachers and 10 students once and skips on rerun."""
    settings = Settings(
        _env_file=None,
        app_env="development",
        demo_password="demo-only-password-123",
    )

    seed_demo(seed_db, settings)
    first_out = capsys.readouterr().out

    teachers = seed_db.scalars(select(User).where(User.role == UserRole.TEACHER)).all()
    students = seed_db.scalars(select(User).where(User.role == UserRole.STUDENT)).all()
    assert len(teachers) == len(DEMO_TEACHERS) == 2
    assert len(students) == len(DEMO_STUDENTS) == 10

    for user in [*teachers, *students]:
        assert verify_password("demo-only-password-123", user.password_hash)
        assert f"created: user {user.email}" in first_out

    # Second run must create no duplicates
    seed_demo(seed_db, settings)
    second_out = capsys.readouterr().out

    assert seed_db.scalar(select(func.count()).select_from(User)) == 12
    for user in [*teachers, *students]:
        assert f"skipped: user {user.email} (already exists)" in second_out


def test_seed_demo_requires_demo_password(seed_db: Session) -> None:
    """Demo seeding must fail clearly if DEMO_PASSWORD is unset or blank."""
    settings = Settings(
        _env_file=None,
        app_env="development",
        demo_password="   ",
    )

    with pytest.raises(SeedConfigError, match="DEMO_PASSWORD"):
        seed_demo(seed_db, settings)


def test_cli_exits_with_error_when_production_admin_missing(
    seed_db: Session,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    """CLI exits non-zero with a clear stderr message when production admin env vars are missing."""
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SECRET_KEY", "prod-secret-key")
    monkeypatch.delenv("ADMIN_EMAIL", raising=False)
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    get_settings.cache_clear()

    def _test_session_local() -> Session:
        return seed_db

    monkeypatch.setattr("app.seed.SessionLocal", _test_session_local)

    exit_code = main(["--essentials"])
    err = capsys.readouterr().err

    get_settings.cache_clear()
    assert exit_code == 1
    assert "ADMIN_EMAIL and ADMIN_PASSWORD" in err


def test_cli_requires_mode_flag() -> None:
    """CLI exits with usage error when neither --essentials nor --demo is passed."""
    with pytest.raises(SystemExit) as exc_info:
        main([])
    assert exc_info.value.code == 2
