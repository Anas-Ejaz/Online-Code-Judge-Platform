import argparse
import sys
from collections.abc import Sequence
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.enums import ALLOWED_LANGUAGES, UserRole
from app.models.setting import Setting
from app.models.user import User

DEFAULT_SETTINGS: tuple[tuple[str, Any, str], ...] = (
    ("ai_review_enabled", True, "Enable AI code review for submissions."),
    (
        "allowed_languages",
        list(ALLOWED_LANGUAGES),
        "Programming languages enabled on the platform.",
    ),
    (
        "default_time_limit_ms",
        2000,
        "Default per-problem execution time limit in milliseconds.",
    ),
    (
        "default_memory_limit_mb",
        256,
        "Default per-problem memory limit in megabytes.",
    ),
    (
        "max_submission_size_kb",
        64,
        "Maximum allowed submission source size in kilobytes.",
    ),
    (
        "registration_enabled",
        False,
        "Allow self-registration without admin invitation.",
    ),
)

DEMO_TEACHERS: tuple[tuple[str, str], ...] = (
    ("teacher1@judge.local", "Teacher One"),
    ("teacher2@judge.local", "Teacher Two"),
)

DEMO_STUDENTS: tuple[tuple[str, str], ...] = tuple(
    (f"student{i:02d}@judge.local", f"Student {i:02d}") for i in range(1, 11)
)


class SeedConfigError(RuntimeError):
    """Raised when required seed environment variables are missing or invalid."""


def _is_present(value: str | None) -> bool:
    """Return True if a string environment value is non-empty after stripping."""
    return bool(value and value.strip())


def _seed_user(
    db: Session,
    *,
    email: str,
    full_name: str,
    role: UserRole,
    password: str,
) -> bool:
    """Create a user if the normalized email does not already exist; return True if created."""
    normalized_email = email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        print(f"skipped: user {normalized_email} (already exists)")
        return False

    user = User(
        email=normalized_email,
        full_name=full_name,
        role=role,
        password_hash=hash_password(password),
        is_active=True,
        email_verified_at=datetime.now(UTC),
    )
    db.add(user)
    print(f"created: user {normalized_email} ({role.value})")
    return True


def _seed_setting(
    db: Session,
    *,
    key: str,
    value: Any,
    description: str,
) -> bool:
    """Create a setting if the key does not already exist; return True if created."""
    existing = db.scalar(select(Setting).where(Setting.key == key))
    if existing is not None:
        print(f"skipped: setting {key} (already exists)")
        return False

    setting = Setting(
        key=key,
        value=value,
        description=description,
    )
    db.add(setting)
    print(f"created: setting {key}")
    return True


def seed_essentials(db: Session, settings: Settings) -> None:
    """Seed the admin user from env vars and default platform settings."""
    has_email = _is_present(settings.admin_email)
    has_password = _is_present(settings.admin_password)

    if not (has_email and has_password):
        if settings.is_production:
            raise SeedConfigError(
                "ADMIN_EMAIL and ADMIN_PASSWORD must be set and non-empty when APP_ENV=production."
            )
        print("skipped: admin user (ADMIN_EMAIL and ADMIN_PASSWORD not set)")
    else:
        assert settings.admin_email is not None
        assert settings.admin_password is not None
        _seed_user(
            db,
            email=settings.admin_email,
            full_name="Platform Admin",
            role=UserRole.ADMIN,
            password=settings.admin_password,
        )

    for key, value, description in DEFAULT_SETTINGS:
        _seed_setting(db, key=key, value=value, description=description)

    db.commit()


def seed_demo(db: Session, settings: Settings) -> None:
    """Seed 2 demo teachers and 10 demo students using DEMO_PASSWORD."""
    if not _is_present(settings.demo_password):
        raise SeedConfigError(
            "DEMO_PASSWORD must be set and non-empty when running --demo."
        )

    assert settings.demo_password is not None
    demo_password = settings.demo_password

    for email, full_name in DEMO_TEACHERS:
        _seed_user(
            db,
            email=email,
            full_name=full_name,
            role=UserRole.TEACHER,
            password=demo_password,
        )

    for email, full_name in DEMO_STUDENTS:
        _seed_user(
            db,
            email=email,
            full_name=full_name,
            role=UserRole.STUDENT,
            password=demo_password,
        )

    db.commit()


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments for the seed script."""
    parser = argparse.ArgumentParser(
        prog="python -m app.seed",
        description="Seed essential and/or demo data into the database.",
    )
    parser.add_argument(
        "--essentials",
        action="store_true",
        help="Seed admin user from ADMIN_EMAIL/ADMIN_PASSWORD and default settings.",
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="Seed 2 demo teachers and 10 demo students using DEMO_PASSWORD.",
    )
    args = parser.parse_args(argv)
    if not (args.essentials or args.demo):
        parser.error("At least one of --essentials or --demo is required.")
    return args


def main(argv: Sequence[str] | None = None) -> int:
    """CLI entrypoint for database seeding."""
    args = parse_args(argv)
    try:
        settings = get_settings()
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    with SessionLocal() as db:
        try:
            if args.essentials:
                seed_essentials(db, settings)
            if args.demo:
                seed_demo(db, settings)
        except SeedConfigError as exc:
            db.rollback()
            print(f"Error: {exc}", file=sys.stderr)
            return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
