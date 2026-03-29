"""
models/prophet_model.py — Prophet trend forecaster
Falls back to moving average extrapolation if Prophet not installed.
"""

import pandas as pd
import numpy as np
from typing import Tuple, List
from app.utils.logger import get_logger

logger = get_logger(__name__)


def forecast_prophet(df: pd.DataFrame, days=5) -> List[float]:
    try:
        from prophet import Prophet
        import warnings; warnings.filterwarnings("ignore")
        prophet_df = df[["time","close"]].copy()
        prophet_df["ds"] = pd.to_datetime(prophet_df["time"], unit="s")
        prophet_df["y"]  = prophet_df["close"]
        m = Prophet(daily_seasonality=False, weekly_seasonality=True, yearly_seasonality=True, changepoint_prior_scale=0.05)
        m.fit(prophet_df[["ds","y"]])
        future = m.make_future_dataframe(periods=days)
        forecast = m.predict(future)
        return forecast["yhat"].tail(days).tolist()
    except Exception as e:
        logger.warning(f"Prophet not available, using trend extrapolation: {e}")
        return _trend_extrapolation(df["close"], days)


def prophet_signal(df: pd.DataFrame) -> Tuple[str, float]:
    forecast = forecast_prophet(df, 5)
    if not forecast:
        return "HOLD", 55.0
    ret = (forecast[-1] - df["close"].iloc[-1]) / df["close"].iloc[-1]
    if   ret >  0.015: return "BUY",  min(60 + ret * 200, 85)
    elif ret < -0.015: return "SELL", min(60 + abs(ret) * 200, 85)
    else:              return "HOLD", 55.0


def _trend_extrapolation(close: pd.Series, days: int) -> List[float]:
    last  = close.iloc[-1]
    slope = (close.iloc[-1] - close.iloc[-min(20, len(close))]) / min(20, len(close))
    return [float(last + slope * (i + 1)) for i in range(days)]
