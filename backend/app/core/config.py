from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    host: str = "127.0.0.1"
    port: int = 8000
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    local_db_path: str = "./data/nirvighna.db"
    local_evidence_dir: str = "./data/evidence"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    google_safe_browsing_api_key: str = ""
    virustotal_api_key: str = ""

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_evidence_bucket: str = "nirvighna-evidence"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def gemini_configured(self) -> bool:
        return bool(self.gemini_api_key.strip())

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url.strip() and self.supabase_anon_key.strip())

    @property
    def safe_browsing_configured(self) -> bool:
        return bool(self.google_safe_browsing_api_key.strip())

    @property
    def virustotal_configured(self) -> bool:
        return bool(self.virustotal_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
