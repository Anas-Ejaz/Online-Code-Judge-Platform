from enum import StrEnum

ALLOWED_LANGUAGES: tuple[str, ...] = ("python", "cpp", "java")


class UserRole(StrEnum):
    """Server-enforced user authorization roles."""

    ADMIN = "admin"
    TEACHER = "teacher"
    STUDENT = "student"


class SubmissionStatus(StrEnum):
    """Lifecycle states for a queued submission."""

    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class SubmissionVerdict(StrEnum):
    """Execution verdicts for a submission or individual test case."""

    AC = "AC"
    WA = "WA"
    TLE = "TLE"
    MLE = "MLE"
    OLE = "OLE"
    RE = "RE"
    CE = "CE"
    IE = "IE"
