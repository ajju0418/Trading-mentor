"""
storage.py — SQLite storage using built-in sqlite3
"""

import sqlite3
import pandas as pd
import json
import os
from app.utils.logger import get_logger

logger = get_logger(__name__)

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "tradementor.db")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS ohlcv_cache (
                symbol    TEXT,
                period    TEXT,
                interval  TEXT,
                data_json TEXT,
                updated_at INTEGER,
                PRIMARY KEY (symbol, period, interval)
            );
            CREATE TABLE IF NOT EXISTS signals_cache (
                symbol     TEXT PRIMARY KEY,
                signal_json TEXT,
                updated_at  INTEGER
            );
            CREATE TABLE IF NOT EXISTS portfolio (
                id         TEXT PRIMARY KEY,
                user_id    TEXT DEFAULT 'local',
                data_json  TEXT,
                updated_at INTEGER
            );
        """)
        conn.commit()
    logger.info("SQLite DB initialised")


def cache_ohlcv(symbol: str, period: str, interval: str, df: pd.DataFrame):
    with get_conn() as conn:
        import time
        conn.execute(
            "REPLACE INTO ohlcv_cache VALUES (?,?,?,?,?)",
            (symbol, period, interval, df.to_json(orient="records"), int(time.time()))
        )
        conn.commit()


def get_cached_ohlcv(symbol: str, period: str, interval: str, max_age_seconds: int = 3600) -> pd.DataFrame | None:
    import time
    with get_conn() as conn:
        row = conn.execute(
            "SELECT data_json, updated_at FROM ohlcv_cache WHERE symbol=? AND period=? AND interval=?",
            (symbol, period, interval)
        ).fetchone()
        if row and (time.time() - row["updated_at"]) < max_age_seconds:
            return pd.read_json(row["data_json"], orient="records")
    return None
