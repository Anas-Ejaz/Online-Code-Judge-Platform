from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.problem import Problem
    from app.models.submission import Submission
    from app.models.user import User

JSONType = JSON().with_variant(JSONB(), "postgresql")


class Test(TimestampMixin, Base):
    """Timed problem set / assessment."""

    __tablename__ = "tests"
    __table_args__ = (Index("ix_tests_window", "is_published", "starts_at", "ends_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    duration_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    access_code: Mapped[str | None] = mapped_column(
        String(64), unique=True, nullable=True, index=True
    )
    access_password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    submission_limit: Mapped[int | None] = mapped_column(Integer, nullable=True)
    scoring_mode: Mapped[str] = mapped_column(String(32), nullable=False, default="best")
    allowed_languages: Mapped[list[str] | None] = mapped_column(JSONType, nullable=True)
    is_published: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    results_released: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    author: Mapped["User | None"] = relationship(back_populates="tests")
    test_problems: Mapped[list["TestProblem"]] = relationship(
        back_populates="test",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="TestProblem.order_index",
    )
    assignments: Mapped[list["TestAssignment"]] = relationship(
        back_populates="test",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    submissions: Mapped[list["Submission"]] = relationship(
        back_populates="test",
        passive_deletes=True,
    )


class TestProblem(Base):
    """Association between a timed test and a problem with order and points."""

    __tablename__ = "test_problems"

    test_id: Mapped[int] = mapped_column(
        ForeignKey("tests.id", ondelete="CASCADE"), primary_key=True
    )
    problem_id: Mapped[int] = mapped_column(
        ForeignKey("problems.id", ondelete="CASCADE"), primary_key=True
    )
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    points: Mapped[int] = mapped_column(Integer, nullable=False, default=100)

    test: Mapped["Test"] = relationship(back_populates="test_problems")
    problem: Mapped["Problem"] = relationship(back_populates="test_links")


class TestAssignment(Base):
    """Student assignment to a timed test."""

    __tablename__ = "test_assignments"

    test_id: Mapped[int] = mapped_column(
        ForeignKey("tests.id", ondelete="CASCADE"), primary_key=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    assigned_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    test: Mapped["Test"] = relationship(back_populates="assignments")
    user: Mapped["User"] = relationship(back_populates="test_assignments")
