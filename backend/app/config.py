from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./style_copy.db"

    google_api_key: str = ""
    vision_model: str = "gemini-flash-latest"
    image_model: str = "imagen-4.0-generate-001"

    cors_origins: list[str] = ["http://localhost:5173"]

    site_password: str = ""


settings = Settings()
