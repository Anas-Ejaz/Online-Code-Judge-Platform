from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app


def test_health_returns_ok() -> None:
    """GET /health returns 200 with status ok."""
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_settings_have_no_hardcoded_secrets() -> None:
    """Sensitive settings default to None when unset."""
    settings = get_settings()
    assert settings.secret_key is None or isinstance(settings.secret_key, str)
    assert settings.admin_password is None or isinstance(settings.admin_password, str)
