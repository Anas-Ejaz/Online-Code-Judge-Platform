from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.submission import Submission, SubmissionResult
    from app.models.test import TestProblem
    from app.models.user import User

JSONType = JSON().with_variant(JSONB(), "postgresql")


class Problem(TimestampMixin, Base):
    """Coding problem authored by a teacher or admin."""

    __tablename__ = "problems"
    __table_args__ = (
        CheckConstraint(
            "reference_language IS NULL OR reference_language IN ('python', 'cpp', 'java')",
            name="reference_language_allowed",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    difficulty: Mapped[str] = mapped_column(String(32), nullable=False)
    time_limit_ms: Mapped[int] = mapped_column(Integer, nullable=False, default=2000)
    memory_limit_mb: Mapped[int] = mapped_column(Integer, nullable=False, default=256)
    comparison_mode: Mapped[str] = mapped_column(String(32), nullable=False, default="exact")
    float_tolerance: Mapped[float | None] = mapped_column(Float, nullable=True)
    marks: Mapped[int] = mapped_column(Integer, nullable=False, default=100)
    starter_code: Mapped[dict[str, str] | None] = mapped_column(JSONType, nullable=True)
    reference_solution_code: Mapped[str | None] = mapped_column(Text, nullable=True)
    reference_language: Mapped[str | None] = mapped_column(String(16), nullable=True)
    is_published: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, index=True
    )
    is_archived: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, index=True
    )
    created_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )

    author: Mapped["User | None"] = relationship(back_populates="problems")
    test_cases: Mapped[list["TestCase"]] = relationship(
        back_populates="problem",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="TestCase.order_index",
    )
    test_links: Mapped[list["TestProblem"]] = relationship(
        back_populates="problem",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    submissions: Mapped[list["Submission"]] = relationship(
        back_populates="problem",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class TestCase(Base):
    """Sample or hidden test case belonging to a problem."""

    __tablename__ = "test_cases"
    __table_args__ = (Index("ix_test_cases_problem_order", "problem_id", "order_index"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    problem_id: Mapped[int] = mapped_column(
        ForeignKey("problems.id", ondelete="CASCADE"), nullable=False, index=True
    )
    input: Mapped[str] = mapped_column(Text, nullable=False)
    expected_output: Mapped[str] = mapped_column(Text, nullable=False)
    is_hidden: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    weight: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    problem: Mapped["Problem"] = relationship(back_populates="test_cases")
    submission_results: Mapped[list["SubmissionResult"]] = relationship(
        back_populates="test_case",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
