"""
trend_following.py — ADX + EMA trend-following strategy
"""
import pandas as pd
from app.indicators.trend    import ema, adx


def trend_following_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 50:
        return "HOLD"
    adx_val  = adx(df).iloc[i]
    ema20    = ema(df["close"], 20).iloc[i]
    ema50    = ema(df["close"], 50).iloc[i]
    price    = df["close"].iloc[i]
    # Only trade when trend is strong (ADX > 25)
    if adx_val < 25:
        return "HOLD"
    if ema20 > ema50 and price > ema20:
        return "BUY"
    if ema20 < ema50 and price < ema20:
        return "SELL"
    return "HOLD"
