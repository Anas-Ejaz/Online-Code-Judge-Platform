from functools import lru_cache
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # General
    app_env: str = "development"
    secret_key: str | None = None
    access_token_expire_minutes: int = 60
    auth_cookie_name: str = "access_token"

    # Database
    postgres_user: str = "judge"
    postgres_password: str | None = None
    postgres_db: str = "judge"
    postgres_host: str = "db"
    postgres_port: int = 5432

    # Admin seed
    admin_email: str | None = None
    admin_password: str | None = None
    demo_password: str | None = None

    # Email
    smtp_host: str = "mailpit"
    smtp_port: int = 1025
    smtp_from: str = "no-reply@judge.local"

    # AI
    ai_enabled: bool = True
    gemini_api_key: str | None = None
    groq_api_key: str | None = None

    @property
    def is_production(self) -> bool:
        """Return True when APP_ENV is configured for production."""
        return self.app_env.strip().lower() == "production"

    @model_validator(mode="after")
    def validate_production_settings(self) -> "Settings":
        """Refuse to start in production if SECRET_KEY is missing or blank."""
        if self.is_production and not (self.secret_key and self.secret_key.strip()):
            raise ValueError("SECRET_KEY must be set and non-empty when APP_ENV is production.")
        return self

    @property
    def database_url(self) -> str:
        """Build the PostgreSQL connection URL from configured settings."""
        password = self.postgres_password or ""
        return (
            f"postgresql+psycopg://{self.postgres_user}:{password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()
