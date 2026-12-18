from fastapi import APIRouter, Depends

from app.core.deps import require_role
from app.models.enums import UserRole
from app.models.user import User

router = APIRouter(tags=["ping"])


@router.get("/admin/ping")
def admin_ping(
    current_user: User = Depends(require_role(UserRole.ADMIN)),
) -> dict[str, str]:
    """Verify admin-only access."""
    return {"status": "ok", "role": current_user.role.value}


@router.get("/teacher/ping")
def teacher_ping(
    current_user: User = Depends(require_role(UserRole.TEACHER, UserRole.ADMIN)),
) -> dict[str, str]:
    """Verify teacher and admin access."""
    return {"status": "ok", "role": current_user.role.value}


@router.get("/student/ping")
def student_ping(
    current_user: User = Depends(require_role(UserRole.STUDENT)),
) -> dict[str, str]:
    """Verify student-only access."""
    return {"status": "ok", "role": current_user.role.value}
