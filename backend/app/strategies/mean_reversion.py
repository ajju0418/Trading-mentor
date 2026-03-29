"""
mean_reversion.py — Bollinger Band mean reversion + RSI confirmation
"""
import pandas as pd
from app.indicators.volatility import bollinger_bands
from app.indicators.momentum   import rsi


def mean_reversion_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 21:
        return "HOLD"
    upper, mid, lower = bollinger_bands(df["close"])
    r = rsi(df["close"]).iloc[i]
    price = df["close"].iloc[i]
    # Buy when price pierces lower band AND RSI confirms oversold
    if price < lower.iloc[i] and r < 40:
        return "BUY"
    # Sell when price pierces upper band AND RSI confirms overbought
    if price > upper.iloc[i] and r > 60:
        return "SELL"
    # Exit at mid band
    if abs(price - mid.iloc[i]) / mid.iloc[i] < 0.003:
        return "SELL"
    return "HOLD"
