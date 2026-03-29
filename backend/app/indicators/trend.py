"""
indicators/trend.py — SMA, EMA, MACD, ADX, Supertrend
"""

import pandas as pd
import numpy as np


def sma(series: pd.Series, period: int) -> pd.Series:
    return series.rolling(period).mean()


def ema(series: pd.Series, period: int) -> pd.Series:
    return series.ewm(span=period, adjust=False).mean()


def macd(close: pd.Series, fast=12, slow=26, signal=9):
    ema_fast   = ema(close, fast)
    ema_slow   = ema(close, slow)
    macd_line  = ema_fast - ema_slow
    signal_line = ema(macd_line, signal)
    histogram   = macd_line - signal_line
    return macd_line, signal_line, histogram


def adx(df: pd.DataFrame, period=14) -> pd.Series:
    high  = df["high"];  low = df["low"];  close = df["close"]
    tr    = pd.concat([high - low, (high - close.shift()).abs(), (low - close.shift()).abs()], axis=1).max(axis=1)
    plus_dm  = (high.diff()).where((high.diff() > low.diff().abs()) & (high.diff() > 0), 0)
    minus_dm = (low.diff().abs()).where((low.diff().abs() > high.diff()) & (low.diff().abs() > 0), 0)
    atr   = tr.ewm(alpha=1/period, adjust=False).mean()
    plus_di  = 100 * plus_dm.ewm(alpha=1/period, adjust=False).mean() / atr
    minus_di = 100 * minus_dm.ewm(alpha=1/period, adjust=False).mean() / atr
    dx = 100 * (plus_di - minus_di).abs() / (plus_di + minus_di).replace(0, np.nan)
    return dx.ewm(alpha=1/period, adjust=False).mean()


def supertrend(df: pd.DataFrame, period=10, multiplier=3):
    hl2   = (df["high"] + df["low"]) / 2
    atr_s = df["high"].combine(df["close"].shift(), max) - df["low"].combine(df["close"].shift(), min)
    atr_s = atr_s.ewm(span=period, adjust=False).mean()
    upper = hl2 + multiplier * atr_s
    lower = hl2 - multiplier * atr_s
    trend = pd.Series(index=df.index, dtype=float)
    direction = pd.Series(index=df.index, dtype=int)
    for i in range(1, len(df)):
        if df["close"].iloc[i] > upper.iloc[i - 1]:
            trend.iloc[i] = lower.iloc[i]; direction.iloc[i] = 1
        elif df["close"].iloc[i] < lower.iloc[i - 1]:
            trend.iloc[i] = upper.iloc[i]; direction.iloc[i] = -1
        else:
            trend.iloc[i] = trend.iloc[i-1]; direction.iloc[i] = direction.iloc[i-1]
    return trend, direction
