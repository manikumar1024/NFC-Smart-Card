"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql+asyncpg://postgres:postgres123@localhost:5432/smart_student_card"

    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True

    # Timezone
    timezone: str = "Asia/Kolkata"

    # Duplicate attendance window (seconds)
    duplicate_window_seconds: int = 60

    # Admin API key
    admin_api_key: str = "admin-secret-key-change-me"

    # CORS
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
