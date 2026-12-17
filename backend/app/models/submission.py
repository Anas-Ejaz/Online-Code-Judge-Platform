from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import SubmissionStatus, SubmissionVerdict

if TYPE_CHECKING:
    from app.models.ai_review import AIReview
    from app.models.problem import Problem, TestCase
    from app.models.test import Test
    from app.models.user import User


class Submission(TimestampMixin, Base):
    """Student code submission and PostgreSQL worker queue item."""

    __tablename__ = "submissions"
    __table_args__ = (
        CheckConstraint(
            "language IN ('python', 'cpp', 'java')",
            name="language_allowed",
        ),
        Index("ix_submissions_status_created_at", "status", "created_at"),
        Index("ix_submissions_status_started_at", "status", "started_at"),
        Index("ix_submissions_user_problem_created", "user_id", "problem_id", "created_at"),
        Index("ix_submissions_test_user", "test_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    problem_id: Mapped[int] = mapped_column(
        ForeignKey("problems.id", ondelete="CASCADE"), nullable=False
    )
    test_id: Mapped[int | None] = mapped_column(
        ForeignKey("tests.id", ondelete="SET NULL"), nullable=True
    )
    language: Mapped[str] = mapped_column(String(16), nullable=False)
    code: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[SubmissionStatus] = mapped_column(
        Enum(
            SubmissionStatus,
            name="submission_status",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
        default=SubmissionStatus.PENDING,
    )
    verdict: Mapped[SubmissionVerdict | None] = mapped_column(
        Enum(
            SubmissionVerdict,
            name="submission_verdict",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=True,
    )
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    worker_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    passed_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    total_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    score: Mapped[float | None] = mapped_column(Float, nullable=True)
    final_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    teacher_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    teacher_feedback: Mapped[str | None] = mapped_column(Text, nullable=True)
    released: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    execution_time_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    memory_used_kb: Mapped[int | None] = mapped_column(Integer, nullable=True)
    compile_output: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped["User"] = relationship(back_populates="submissions")
    problem: Mapped["Problem"] = relationship(back_populates="submissions")
    test: Mapped["Test | None"] = relationship(back_populates="submissions")
    results: Mapped[list["SubmissionResult"]] = relationship(
        back_populates="submission",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    ai_review: Mapped["AIReview | None"] = relationship(
        back_populates="submission",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class SubmissionResult(Base):
    """Per-test-case execution result for a submission.

    actual_output and error_output are populated only for public test cases;
    hidden test cases store only verdict, execution_time_ms, and memory_used_kb.
    """

    __tablename__ = "submission_results"
    __table_args__ = (
        UniqueConstraint("submission_id", "test_case_id", name="uq_submission_test_case"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    submission_id: Mapped[int] = mapped_column(
        ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    test_case_id: Mapped[int] = mapped_column(
        ForeignKey("test_cases.id", ondelete="CASCADE"), nullable=False, index=True
    )
    verdict: Mapped[SubmissionVerdict] = mapped_column(
        Enum(
            SubmissionVerdict,
            name="submission_verdict",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
    )
    execution_time_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    memory_used_kb: Mapped[int | None] = mapped_column(Integer, nullable=True)
    actual_output: Mapped[str | None] = mapped_column(Text, nullable=True)
    error_output: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    submission: Mapped["Submission"] = relationship(back_populates="results")
    test_case: Mapped["TestCase"] = relationship(back_populates="submission_results")
