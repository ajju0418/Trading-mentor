"""
indicators/volatility.py — Bollinger Bands, ATR, Keltner
"""

import pandas as pd
import numpy as np
from app.indicators.trend import ema


def bollinger_bands(close: pd.Series, period=20, std_dev=2):
    mid   = close.rolling(period).mean()
    std   = close.rolling(period).std()
    upper = mid + std_dev * std
    lower = mid - std_dev * std
    return upper, mid, lower


def atr(df: pd.DataFrame, period=14) -> pd.Series:
    high, low, close = df["high"], df["low"], df["close"]
    tr = pd.concat([
        high - low,
        (high - close.shift()).abs(),
        (low  - close.shift()).abs(),
    ], axis=1).max(axis=1)
    return tr.ewm(alpha=1/period, adjust=False).mean()


def keltner_channels(df: pd.DataFrame, ema_period=20, atr_period=10, multiplier=2):
    mid   = ema(df["close"], ema_period)
    atr_v = atr(df, atr_period)
    upper = mid + multiplier * atr_v
    lower = mid - multiplier * atr_v
    return upper, mid, lower
