from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # SMTP Configuration for Gmail (Optional - only required when sending emails)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: Optional[str] = None  # Gmail address
    SMTP_PASSWORD: Optional[str] = None  # Gmail App Password (not regular password)
    SMTP_FROM_EMAIL: Optional[str] = None  # Sender email (usually same as SMTP_USERNAME)
    SMTP_FROM_NAME: str = "Job Bank Notification System"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

