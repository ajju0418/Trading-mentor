"""
strategies/ — All trading strategies
"""

import pandas as pd
import numpy as np
from app.indicators.trend     import ema, macd
from app.indicators.momentum  import rsi
from app.indicators.volatility import bollinger_bands


# ── EMA Crossover ────────────────────────────────────────────
def ema_crossover_strategy(df: pd.DataFrame, i: int, fast=20, slow=50) -> str:
    if i < slow:
        return "HOLD"
    fast_ema = ema(df["close"], fast)
    slow_ema = ema(df["close"], slow)
    if fast_ema.iloc[i] > slow_ema.iloc[i] and fast_ema.iloc[i-1] <= slow_ema.iloc[i-1]:
        return "BUY"
    if fast_ema.iloc[i] < slow_ema.iloc[i] and fast_ema.iloc[i-1] >= slow_ema.iloc[i-1]:
        return "SELL"
    return "HOLD"


# ── RSI Mean Reversion ───────────────────────────────────────
def rsi_mean_reversion_strategy(df: pd.DataFrame, i: int, ob=70, os=30) -> str:
    if i < 15:
        return "HOLD"
    r = rsi(df["close"]).iloc[i]
    if r < os:  return "BUY"
    if r > ob:  return "SELL"
    return "HOLD"


# ── MACD Momentum ────────────────────────────────────────────
def macd_momentum_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 27:
        return "HOLD"
    macd_l, sig_l, _ = macd(df["close"])
    if macd_l.iloc[i] > sig_l.iloc[i] and macd_l.iloc[i-1] <= sig_l.iloc[i-1]:
        return "BUY"
    if macd_l.iloc[i] < sig_l.iloc[i] and macd_l.iloc[i-1] >= sig_l.iloc[i-1]:
        return "SELL"
    return "HOLD"


# ── Bollinger Breakout ───────────────────────────────────────
def bollinger_breakout_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 21:
        return "HOLD"
    upper, _, lower = bollinger_bands(df["close"])
    if df["close"].iloc[i] < lower.iloc[i]:  return "BUY"
    if df["close"].iloc[i] > upper.iloc[i]:  return "SELL"
    return "HOLD"


# ── Swing Trading (multi-condition) ─────────────────────────
def swing_trading_strategy(df: pd.DataFrame, i: int) -> str:
    if i < 50:
        return "HOLD"
    r     = rsi(df["close"]).iloc[i]
    macd_l, sig_l, _ = macd(df["close"])
    ema20 = ema(df["close"], 20).iloc[i]
    price = df["close"].iloc[i]
    buy_score  = (1 if r < 40 else 0) + (1 if macd_l.iloc[i] > sig_l.iloc[i] else 0) + (1 if price > ema20 else 0)
    sell_score = (1 if r > 60 else 0) + (1 if macd_l.iloc[i] < sig_l.iloc[i] else 0) + (1 if price < ema20 else 0)
    if buy_score  >= 2: return "BUY"
    if sell_score >= 2: return "SELL"
    return "HOLD"


STRATEGY_MAP = {
    "EMA Crossover":       ema_crossover_strategy,
    "RSI Mean Reversion":  rsi_mean_reversion_strategy,
    "MACD Momentum":       macd_momentum_strategy,
    "Bollinger Breakout":  bollinger_breakout_strategy,
    "Swing Trading":       swing_trading_strategy,
    "Scalping":            None,   # loaded lazily
    "Trend Following":     None,   # loaded lazily
    "Mean Reversion":      None,   # loaded lazily
}

# Lazy-load to avoid circular imports
def _load_extras():
    from app.strategies.scalping        import scalping_strategy
    from app.strategies.trend_following import trend_following_strategy
    from app.strategies.mean_reversion  import mean_reversion_strategy
    STRATEGY_MAP["Scalping"]        = scalping_strategy
    STRATEGY_MAP["Trend Following"] = trend_following_strategy
    STRATEGY_MAP["Mean Reversion"]  = mean_reversion_strategy

_load_extras()
