from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import UserRole


class LoginRequest(BaseModel):
    """Payload for user login."""

    email: str
    password: str


class UserResponse(BaseModel):
    """Public representation of an authenticated user."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    email_verified_at: datetime | None = None


class MessageResponse(BaseModel):
    """Simple status message response."""

    detail: str
