"""
api/routes/market.py — OHLCV + indicators endpoints
"""

from fastapi import APIRouter, Query, HTTPException
from typing import List
import pandas as pd

from app.data.fetcher   import fetch_ohlcv, fetch_quote
from app.data.storage   import get_cached_ohlcv, cache_ohlcv
from app.data.processor import clean_ohlcv
from app.indicators.trend      import ema, macd, adx
from app.indicators.momentum   import rsi, stochastic, williams_r
from app.indicators.volatility import bollinger_bands, atr
from app.indicators.volume     import obv, vwap
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("/ohlcv/{symbol}")
async def get_ohlcv(
    symbol:   str,
    period:   str = Query("1Y"),
    interval: str = Query("1D"),
):
    df = get_cached_ohlcv(symbol.upper(), period, interval)
    if df is None:
        df = fetch_ohlcv(symbol.upper(), period, interval)
        df = clean_ohlcv(df)
        cache_ohlcv(symbol.upper(), period, interval, df)
    records = df[["time","open","high","low","close","volume"]].to_dict(orient="records")
    return records


@router.get("/quote/{symbol}")
async def get_quote(symbol: str):
    return fetch_quote(symbol.upper())


@router.get("/indicators/{symbol}")
async def get_indicators(symbol: str, period: str = Query("1Y")):
    df = fetch_ohlcv(symbol.upper(), period)
    df = clean_ohlcv(df)
    if len(df) < 30:
        raise HTTPException(status_code=404, detail="Not enough data")

    close = df["close"]
    macd_l, sig_l, hist = macd(close)
    bb_u, bb_m, bb_l    = bollinger_bands(close)
    stoch_k, stoch_d    = stochastic(df)

    return {
        "rsi":     float(rsi(close).iloc[-1]),
        "macd":    float(macd_l.iloc[-1]),
        "signal":  float(sig_l.iloc[-1]),
        "hist":    float(hist.iloc[-1]),
        "ema20":   float(ema(close, 20).iloc[-1]),
        "ema50":   float(ema(close, 50).iloc[-1]),
        "bb_upper":float(bb_u.iloc[-1]),
        "bb_mid":  float(bb_m.iloc[-1]),
        "bb_lower":float(bb_l.iloc[-1]),
        "atr":     float(atr(df).iloc[-1]),
        "adx":     float(adx(df).iloc[-1]),
        "obv":     float(obv(df).iloc[-1]),
        "vwap":    float(vwap(df).iloc[-1]),
        "stoch_k": float(stoch_k.iloc[-1]),
        "stoch_d": float(stoch_d.iloc[-1]),
        "will_r":  float(williams_r(df).iloc[-1]),
    }
