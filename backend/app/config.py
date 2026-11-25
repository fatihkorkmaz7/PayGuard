from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "PayGuard API"
    app_version: str = "0.1.0"
    debug: bool = False

    database_url: str = "postgresql+asyncpg://payguard:payguardpw@localhost:5432/payguard"
    database_url_sync: str = "postgresql+psycopg://payguard:payguardpw@localhost:5432/payguard"

    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Risk defaults
    velocity_window_minutes: int = 10
    velocity_max_tx_count: int = 5
    auto_freeze_violation_limit: int = 3
    maker_checker_threshold: float = 50000.0


settings = Settings()
