"""
processor.py — Data cleaning & feature engineering
"""

import pandas as pd
import numpy as np
from app.utils.logger import get_logger

logger = get_logger(__name__)


def clean_ohlcv(df: pd.DataFrame) -> pd.DataFrame:
    """Remove NaNs, duplicates, sort by time."""
    df = df.drop_duplicates(subset=["time"]).sort_values("time").reset_index(drop=True)
    df = df.dropna(subset=["open","high","low","close","volume"])
    df[["open","high","low","close","volume"]] = df[["open","high","low","close","volume"]].apply(pd.to_numeric, errors="coerce")
    df = df.dropna()
    return df


def add_features(df: pd.DataFrame) -> pd.DataFrame:
    """Add feature columns for ML models: returns, log-returns, volatility, normalised OHLCV."""
    df = df.copy()
    df["return_1d"]  = df["close"].pct_change()
    df["log_return"] = np.log(df["close"] / df["close"].shift(1))
    df["range"]      = (df["high"] - df["low"]) / df["close"]
    df["body"]       = (df["close"] - df["open"]).abs() / df["open"]
    df["upper_wick"] = (df["high"] - df[["close","open"]].max(axis=1)) / df["close"]
    df["lower_wick"] = (df[["close","open"]].min(axis=1) - df["low"]) / df["close"]
    df["vol_ma20"]   = df["volume"].rolling(20).mean()
    df["rel_volume"] = df["volume"] / df["vol_ma20"].replace(0, np.nan)
    return df.dropna()


def normalise(series: pd.Series) -> pd.Series:
    mn, mx = series.min(), series.max()
    if mx == mn:
        return pd.Series(np.zeros(len(series)), index=series.index)
    return (series - mn) / (mx - mn)
