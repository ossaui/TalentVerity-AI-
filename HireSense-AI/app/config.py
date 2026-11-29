from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "HireSense AI"
    environment: str = "development"
    database_url: str = "sqlite:///./hiresense.db"
    jwt_secret_key: str = "talentverity_jwt_production_secret_key_2026"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 168
    backend_cors_origins: str = "http://localhost:8501,http://127.0.0.1:8501,http://localhost:5180,http://127.0.0.1:5180,http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
    use_sentence_transformers: bool = False
    hiresense_embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    openai_api_key: str | None = Field(default=None)
    ollama_base_url: str = "http://localhost:11434"
    llm_provider: str = "template"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("database_url")
    @classmethod
    def _normalize_database_url(cls, value: str) -> str:
        """Accept managed-provider URLs (Render/Heroku style) and pin the psycopg2 driver."""
        if value.startswith("postgres://"):
            return "postgresql+psycopg2://" + value[len("postgres://") :]
        if value.startswith("postgresql://"):
            return "postgresql+psycopg2://" + value[len("postgresql://") :]
        return value

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
