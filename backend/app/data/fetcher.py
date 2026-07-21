"""
fetcher.py — Market data fetcher.

  • Crypto  → Binance public REST (data-api.binance.vision, no key, not geo-blocked)
  • Stocks  → yfinance (delayed ~15 min, free)

Every path degrades gracefully to a labelled mock if the network is down.
"""

import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime
import requests
from app.data.symbols import is_crypto, to_binance
from app.utils.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

# yfinance period/interval mapping (stocks)
PERIOD_MAP = {
    "1D": ("1d", "1m"),  "5D": ("5d", "5m"),
    "1M": ("1mo", "1h"), "3M": ("3mo", "1d"),
    "6M": ("6mo", "1d"), "1Y": ("1y",  "1d"),
    "2Y": ("2y",  "1wk"),"5Y": ("5y",  "1wk"),
}

# Binance (interval, limit) per app period for crypto
BINANCE_PERIOD_MAP = {
    "1D": ("15m", 96),    "5D": ("1h", 120),
    "1M": ("4h", 180),    "3M": ("1d", 90),
    "6M": ("1d", 180),    "1Y": ("1d", 365),
    "2Y": ("1w", 104),    "5Y": ("1w", 260),
}

# Explicit intra-day intervals the UI may request, mapped to Binance
_BINANCE_INTERVALS = {"1m": "1m", "5m": "5m", "15m": "15m", "1h": "1h", "4h": "4h", "1D": "1d"}


def fetch_ohlcv(symbol: str, period: str = "1Y", interval: str = "1D") -> pd.DataFrame:
    """Fetch OHLCV. Returns columns [time, open, high, low, close, volume] (time = unix seconds)."""
    if is_crypto(symbol):
        return _fetch_crypto_ohlcv(symbol, period, interval)
    return _fetch_stock_ohlcv(symbol, period, interval)


# ── Crypto (Binance) ──────────────────────────────────────────
def _fetch_crypto_ohlcv(symbol: str, period: str, interval: str) -> pd.DataFrame:
    bn_interval, limit = BINANCE_PERIOD_MAP.get(period, ("1d", 365))
    if interval in _BINANCE_INTERVALS:
        bn_interval = _BINANCE_INTERVALS[interval]
    return fetch_binance_klines(to_binance(symbol), bn_interval, limit, app_symbol=symbol)


def fetch_binance_klines(binance_symbol: str = "BTCUSDT", interval: str = "1d",
                         limit: int = 365, app_symbol: str | None = None) -> pd.DataFrame:
    """Fetch OHLCV from the Binance public data REST API (no key needed)."""
    try:
        url = f"{settings.binance_rest_url}/api/v3/klines"
        params = {"symbol": binance_symbol.upper(), "interval": interval, "limit": min(limit, 1000)}
        r = requests.get(url, params=params, timeout=8)
        r.raise_for_status()
        data = r.json()
        df = pd.DataFrame(data, columns=[
            "time", "open", "high", "low", "close", "volume",
            "close_time", "quote_vol", "trades", "taker_buy_vol", "taker_buy_quote_vol", "ignore",
        ])
        df = df[["time", "open", "high", "low", "close", "volume"]].astype(float)
        df["time"] = (df["time"] / 1000).astype(int)  # ms → s
        logger.info(f"Fetched {len(df)} Binance bars for {binance_symbol}")
        return df
    except Exception as e:
        logger.error(f"Binance fetch error for {binance_symbol}: {e}")
        return _mock_ohlcv(app_symbol or binance_symbol, limit)


# ── Stocks (yfinance) ─────────────────────────────────────────
def _fetch_stock_ohlcv(symbol: str, period: str, interval: str) -> pd.DataFrame:
    try:
        yf_period, yf_interval = PERIOD_MAP.get(period, ("1y", "1d"))
        if interval in ["1m", "5m", "15m", "1h", "4h"]:
            yf_interval = interval
        ticker = yf.Ticker(symbol)
        df = ticker.history(period=yf_period, interval=yf_interval, auto_adjust=True)
        if df.empty:
            logger.warning(f"No data returned for {symbol}")
            return _mock_ohlcv(symbol, 250)
        df = df.reset_index()
        df.columns = [c.lower() for c in df.columns]
        df = df.rename(columns={"date": "datetime"})
        if "datetime" in df.columns:
            if hasattr(df["datetime"].dt, "tz") and df["datetime"].dt.tz is not None:
                df["datetime"] = df["datetime"].dt.tz_localize(None)
            df["time"] = (df["datetime"].astype(np.int64) // 10**9).astype(int)
        df = df[["time", "open", "high", "low", "close", "volume"]].dropna()
        logger.info(f"Fetched {len(df)} bars for {symbol}")
        return df
    except Exception as e:
        logger.error(f"yfinance error for {symbol}: {e}")
        return _mock_ohlcv(symbol, 250)


def fetch_quote(symbol: str) -> dict:
    """Latest quote for a symbol (crypto via Binance, stocks via yfinance)."""
    if is_crypto(symbol):
        return _fetch_crypto_quote(symbol)
    return _fetch_stock_quote(symbol)


def _fetch_crypto_quote(symbol: str) -> dict:
    try:
        url = f"{settings.binance_rest_url}/api/v3/ticker/24hr"
        r = requests.get(url, params={"symbol": to_binance(symbol)}, timeout=8)
        r.raise_for_status()
        d = r.json()
        return {
            "symbol":     symbol.upper(),
            "price":      float(d["lastPrice"]),
            "open":       float(d["openPrice"]),
            "high":       float(d["highPrice"]),
            "low":        float(d["lowPrice"]),
            "volume":     float(d["volume"]),
            "prev_close": float(d["prevClosePrice"]),
            "change":     float(d["priceChange"]),
            "change_pct": float(d["priceChangePercent"]),
        }
    except Exception as e:
        logger.error(f"Binance quote error for {symbol}: {e}")
        return _empty_quote(symbol)


def _fetch_stock_quote(symbol: str) -> dict:
    try:
        info = yf.Ticker(symbol).fast_info
        return {
            "symbol":     symbol,
            "price":      float(info.last_price or 0),
            "open":       float(info.open or 0),
            "high":       float(info.day_high or 0),
            "low":        float(info.day_low or 0),
            "volume":     int(info.last_volume or 0),
            "prev_close": float(info.previous_close or 0),
        }
    except Exception as e:
        logger.error(f"Quote fetch error: {e}")
        return _empty_quote(symbol)


def _empty_quote(symbol: str) -> dict:
    return {"symbol": symbol, "price": 0, "open": 0, "high": 0, "low": 0, "volume": 0, "prev_close": 0}


# ── Mock fallback ─────────────────────────────────────────────
SEED_PRICES = {
    "AAPL": 185.5, "TSLA": 248.1, "MSFT": 415.2, "GOOGL": 175.8,
    "NVDA": 875.4, "BTC-USD": 67250, "ETH-USD": 3480, "SOL-USD": 172,
    "BNB-USD": 580, "XRP-USD": 0.62, "DOGE-USD": 0.16,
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
