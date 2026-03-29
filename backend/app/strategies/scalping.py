"""
scalping.py — Scalping strategy: short EMA crossover (5/10) + RSI filter
"""
import pandas as pd
from app.indicators.trend    import ema
from app.indicators.momentum import rsi


def scalping_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 15:
        return "HOLD"
    fast = ema(df["close"], 5)
    slow = ema(df["close"], 10)
    r    = rsi(df["close"]).iloc[i]
    if fast.iloc[i] > slow.iloc[i] and fast.iloc[i-1] <= slow.iloc[i-1] and r < 60:
        return "BUY"
    if fast.iloc[i] < slow.iloc[i] and fast.iloc[i-1] >= slow.iloc[i-1] and r > 40:
        return "SELL"
    return "HOLD"
