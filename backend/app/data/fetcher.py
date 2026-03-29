"""
fetcher.py — yfinance + Binance public API data fetcher
"""

import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import requests
from typing import Optional
from app.utils.logger import get_logger

logger = get_logger(__name__)

PERIOD_MAP = {
    "1D": ("1d", "1m"),  "5D": ("5d", "5m"),
    "1M": ("1mo", "1h"), "3M": ("3mo", "1d"),
    "6M": ("6mo", "1d"), "1Y": ("1y",  "1d"),
    "2Y": ("2y",  "1wk"),"5Y": ("5y",  "1wk"),
}


def fetch_ohlcv(symbol: str, period: str = "1Y", interval: str = "1D") -> pd.DataFrame:
    """Fetch OHLCV data from yfinance. Returns a DataFrame with columns [open,high,low,close,volume,time]."""
    try:
        yf_period, yf_interval = PERIOD_MAP.get(period, ("1y", "1d"))
        if interval in ["1m","5m","15m","1h","4h"]:
            yf_interval = interval
        ticker = yf.Ticker(symbol)
        df = ticker.history(period=yf_period, interval=yf_interval, auto_adjust=True)
        if df.empty:
            logger.warning(f"No data returned for {symbol}")
            return _mock_ohlcv(symbol, 250)
        df = df.reset_index()
        df.columns = [c.lower() for c in df.columns]
        df = df.rename(columns={"date": "datetime"})
        # Normalise datetime → unix timestamp
        if "datetime" in df.columns:
            if hasattr(df["datetime"].dt, "tz") and df["datetime"].dt.tz is not None:
                df["datetime"] = df["datetime"].dt.tz_localize(None)
            df["time"] = (df["datetime"].astype(np.int64) // 10**9).astype(int)
        df = df[["time","open","high","low","close","volume"]].dropna()
        logger.info(f"Fetched {len(df)} bars for {symbol}")
        return df
    except Exception as e:
        logger.error(f"yfinance error for {symbol}: {e}")
        return _mock_ohlcv(symbol, 250)


def fetch_quote(symbol: str) -> dict:
    """Get the latest quote for a symbol."""
    try:
        ticker = yf.Ticker(symbol)
        info = ticker.fast_info
        return {
            "symbol":    symbol,
            "price":     float(info.last_price or 0),
            "open":      float(info.open or 0),
            "high":      float(info.day_high or 0),
            "low":       float(info.day_low or 0),
            "volume":    int(info.three_month_average_volume or 0),
            "prev_close":float(info.previous_close or 0),
        }
    except Exception as e:
        logger.error(f"Quote fetch error: {e}")
        return {"symbol": symbol, "price": 0, "open": 0, "high": 0, "low": 0, "volume": 0, "prev_close": 0}


def fetch_binance_klines(symbol: str = "BTCUSDT", interval: str = "1d", limit: int = 250) -> pd.DataFrame:
    """Fetch OHLCV from Binance public REST API (no key needed)."""
    try:
        url = f"https://api.binance.com/api/v3/klines"
        params = {"symbol": symbol.upper(), "interval": interval, "limit": limit}
        r = requests.get(url, params=params, timeout=8)
        r.raise_for_status()
        data = r.json()
        df = pd.DataFrame(data, columns=[
            "time","open","high","low","close","volume",
            "close_time","quote_vol","trades","taker_buy_vol","taker_buy_quote_vol","ignore"
        ])
        df = df[["time","open","high","low","close","volume"]].astype(float)
        df["time"] = (df["time"] / 1000).astype(int)
        return df
    except Exception as e:
        logger.error(f"Binance fetch error: {e}")
        return _mock_ohlcv(symbol, limit)


# ── Mock fallback ─────────────────────────────────────────────
SEED_PRICES = {
    "AAPL": 185.5, "TSLA": 248.1, "MSFT": 415.2, "GOOGL": 175.8,
    "NVDA": 875.4, "BTC-USD": 67250, "ETH-USD": 3480, "SOL-USD": 172,
}

def _mock_ohlcv(symbol: str, bars: int) -> pd.DataFrame:
    import random
    start = int(datetime.now().timestamp()) - bars * 86400
    price = SEED_PRICES.get(symbol.upper(), 100 + random.random() * 300)
    rows = []
    for i in range(bars):
        open_  = price
        high   = open_ * (1 + random.random() * 0.02)
        low    = open_ * (1 - random.random() * 0.02)
        close  = low + random.random() * (high - low)
        volume = int(random.random() * 5e7 + 1e7)
        rows.append({"time": start + i * 86400, "open": open_, "high": high, "low": low, "close": close, "volume": volume})
        price = close
    return pd.DataFrame(rows)
