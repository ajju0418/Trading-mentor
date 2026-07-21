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

    # ── Binance public market data ───────────────────────────────
    # The standard api.binance.com / stream.binance.com hosts are
    # geo/IP-blocked on many networks. The *.vision public-data hosts
    # serve the same market data with no API key and no geo block.
    binance_rest_url: str = "https://data-api.binance.vision"
    binance_ws_url: str = "wss://data-stream.binance.vision"

    # ── Alpaca paper trading (execution — wired in a later milestone)
    alpaca_key: str = ""
    alpaca_secret: str = ""
    alpaca_base_url: str = "https://paper-api.alpaca.markets"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
