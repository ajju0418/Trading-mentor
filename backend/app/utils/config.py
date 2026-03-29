"""
config.py — App settings loaded from environment variables
"""

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    app_name: str = "TradeMentor"
    debug: bool = True
    cors_origins: List[str] = ["http://localhost:5173", "http://localhost:3000", "*"]
    database_url: str = "sqlite:///./tradementor.db"
    alpha_vantage_key: str = "demo"
    redis_url: str = "redis://localhost:6379"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
