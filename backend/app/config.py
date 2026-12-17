from functools import lru_cache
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

    # Database
    postgres_user: str = "judge"
    postgres_password: str | None = None
    postgres_db: str = "judge"
    postgres_host: str = "db"
    postgres_port: int = 5432

    # Admin seed
    admin_email: str | None = None
    admin_password: str | None = None

    # Email
    smtp_host: str = "mailpit"
    smtp_port: int = 1025
    smtp_from: str = "no-reply@judge.local"

    # AI
    ai_enabled: bool = True
    gemini_api_key: str | None = None
    groq_api_key: str | None = None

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
