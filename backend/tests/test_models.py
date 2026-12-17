from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.base import Base
from app.models import (
    AIReview,
    AuditLog,
    AuthToken,
    EmailLog,
    Problem,
    Setting,
    Submission,
    SubmissionResult,
    SubmissionStatus,
    SubmissionVerdict,
    Test,
    TestAssignment,
    TestCase,
    TestProblem,
    User,
    UserRole,
)


@pytest.fixture()
def db_session() -> Session:
    """Create an in-memory SQLite database with foreign keys enabled."""
    engine = create_engine("sqlite:///:memory:")

    @event.listens_for(engine, "connect")
    def _enable_fk(dbapi_conn, _conn_record) -> None:
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


def test_all_expected_tables_registered() -> None:
    """All 13 planned tables exist in SQLAlchemy metadata."""
    expected = {
        "users",
        "auth_tokens",
        "problems",
        "test_cases",
        "tests",
        "test_problems",
        "test_assignments",
        "submissions",
        "submission_results",
        "ai_reviews",
        "email_log",
        "audit_log",
        "settings",
    }
    assert expected.issubset(set(Base.metadata.tables.keys()))


def test_submission_indexes_and_verdicts() -> None:
    """Submissions table has queue/recovery indexes and OLE verdict."""
    sub_table = Base.metadata.tables["submissions"]
    index_names = {idx.name for idx in sub_table.indexes}
    assert "ix_submissions_status_created_at" in index_names
    assert "ix_submissions_status_started_at" in index_names
    assert SubmissionVerdict.OLE.value == "OLE"


def test_language_check_constraint(db_session: Session) -> None:
    """Only python, cpp, and java are allowed for submission language."""
    user = User(
        email="student@example.com",
        full_name="Student One",
        role=UserRole.STUDENT,
        password_hash="hashed",
    )
    problem = Problem(
        title="Two Sum",
        slug="two-sum",
        description="Find two numbers.",
        difficulty="easy",
    )
    db_session.add_all([user, problem])
    db_session.flush()

    bad_sub = Submission(
        user_id=user.id,
        problem_id=problem.id,
        language="rust",
        code="fn main() {}",
    )
    db_session.add(bad_sub)
    with pytest.raises(IntegrityError):
        db_session.flush()
    db_session.rollback()


def test_models_crud_and_cascades(db_session: Session) -> None:
    """Verify relationships, test assignments, auth tokens, reviews, and logs."""
    now = datetime.now(UTC)
    teacher = User(
        email="teacher@example.com",
        full_name="Teacher",
        role=UserRole.TEACHER,
        password_hash="hashed",
        email_verified_at=now,
    )
    student = User(
        email="learner@example.com",
        full_name="Learner",
        role=UserRole.STUDENT,
        password_hash="hashed",
    )
    db_session.add_all([teacher, student])
    db_session.flush()

    token = AuthToken(
        user_id=student.id,
        purpose="email_verify",
        token_hash="abc123hash",
        expires_at=now + timedelta(hours=1),
    )
    problem = Problem(
        title="Echo",
        slug="echo",
        description="Print input.",
        difficulty="easy",
        comparison_mode="whitespace",
        starter_code={"python": "print(input())"},
        reference_language="python",
        created_by=teacher.id,
    )
    db_session.add_all([token, problem])
    db_session.flush()

    public_tc = TestCase(
        problem_id=problem.id,
        input="hi",
        expected_output="hi",
        is_hidden=False,
        weight=1,
        order_index=0,
    )
    hidden_tc = TestCase(
        problem_id=problem.id,
        input="secret",
        expected_output="secret",
        is_hidden=True,
        weight=2,
        order_index=1,
    )
    test = Test(
        title="Quiz 1",
        created_by=teacher.id,
        starts_at=now,
        ends_at=now + timedelta(hours=2),
        access_code="QUIZ1",
        allowed_languages=["python", "cpp"],
    )
    db_session.add_all([public_tc, hidden_tc, test])
    db_session.flush()

    db_session.add(TestProblem(test_id=test.id, problem_id=problem.id, order_index=0))
    db_session.add(TestAssignment(test_id=test.id, user_id=student.id))

    sub = Submission(
        user_id=student.id,
        problem_id=problem.id,
        test_id=test.id,
        language="python",
        code="print(input())",
        status=SubmissionStatus.COMPLETED,
        verdict=SubmissionVerdict.AC,
        passed_count=2,
        total_count=2,
        final_score=100.0,
    )
    db_session.add(sub)
    db_session.flush()

    db_session.add_all(
        [
            SubmissionResult(
                submission_id=sub.id,
                test_case_id=public_tc.id,
                verdict=SubmissionVerdict.AC,
                actual_output="hi",
            ),
            SubmissionResult(
                submission_id=sub.id,
                test_case_id=hidden_tc.id,
                verdict=SubmissionVerdict.AC,
            ),
            AIReview(
                submission_id=sub.id,
                provider="gemini",
                model="gemini-2.5-flash",
                prompt_version="v1",
                status="completed",
                summary="Clean solution.",
                confidence=0.95,
                flagged_disagreement=False,
            ),
            EmailLog(
                user_id=student.id,
                recipient_email=student.email,
                subject="Verify",
                status="sent",
            ),
            AuditLog(
                actor_id=teacher.id,
                action="test.create",
                resource_type="test",
                resource_id=str(test.id),
            ),
            Setting(
                key="ai_review_enabled",
                value=True,
                updated_by=teacher.id,
            ),
        ]
    )
    db_session.commit()

    assert len(sub.results) == 2
    assert sub.ai_review is not None
    assert len(test.assignments) == 1
    assert len(student.auth_tokens) == 1
