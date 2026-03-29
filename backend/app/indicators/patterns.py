"""
indicators/patterns.py — Candlestick pattern detection
"""

import pandas as pd
import numpy as np


def detect_patterns(df: pd.DataFrame) -> pd.DataFrame:
    """Returns a DataFrame with a 'pattern' column of detected patterns per bar."""
    df = df.copy()
    o, h, l, c = df["open"], df["high"], df["low"], df["close"]
    body    = (c - o).abs()
    upper_w = h - pd.concat([o, c], axis=1).max(axis=1)
    lower_w = pd.concat([o, c], axis=1).min(axis=1) - l

    patterns = []
    for i in range(len(df)):
        p = []
        if body.iloc[i] < 0.1 * (h.iloc[i] - l.iloc[i]):
            p.append("Doji")
        if i > 0:
            prev_body = (c.iloc[i-1] - o.iloc[i-1])
            cur_body  = (c.iloc[i] - o.iloc[i])
            if prev_body < 0 and cur_body > 0 and c.iloc[i] > o.iloc[i-1] and o.iloc[i] < c.iloc[i-1]:
                p.append("Bullish Engulfing")
            if prev_body > 0 and cur_body < 0 and c.iloc[i] < o.iloc[i-1] and o.iloc[i] > c.iloc[i-1]:
                p.append("Bearish Engulfing")
        if lower_w.iloc[i] > 2 * body.iloc[i] and upper_w.iloc[i] < body.iloc[i]:
            p.append("Hammer" if c.iloc[i] >= o.iloc[i] else "Hanging Man")
        patterns.append(", ".join(p) if p else "None")
    df["pattern"] = patterns
    return df


def detect_golden_cross(df: pd.DataFrame, fast=50, slow=200) -> bool:
    from app.indicators.trend import ema
    fast_ema = ema(df["close"], fast)
    slow_ema = ema(df["close"], slow)
    if len(df) < slow:
        return False
    return bool(fast_ema.iloc[-2] <= slow_ema.iloc[-2] and fast_ema.iloc[-1] > slow_ema.iloc[-1])


def detect_death_cross(df: pd.DataFrame, fast=50, slow=200) -> bool:
    from app.indicators.trend import ema
    fast_ema = ema(df["close"], fast)
    slow_ema = ema(df["close"], slow)
    if len(df) < slow:
        return False
    return bool(fast_ema.iloc[-2] >= slow_ema.iloc[-2] and fast_ema.iloc[-1] < slow_ema.iloc[-1])
