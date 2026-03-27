from functools import lru_cache
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Internet Speed Test API"
    environment: str = Field(default="development")
    log_level: str = Field(default="INFO")
    cors_allow_origins: List[str] = Field(default_factory=lambda: ["*"])
    max_download_size_mb: int = 250
    max_upload_size_mb: int = 250

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", case_sensitive=False)

    @field_validator("cors_allow_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            origins = [origin.strip() for origin in value.split(",") if origin.strip()]
            return origins or ["*"]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
