"""
models/ensemble.py — Voting ensemble of XGBoost + LSTM + Prophet
"""

import pandas as pd
from typing import Dict, Any
from app.models.xgb_model     import predict_signal as xgb_predict
from app.models.lstm_model    import lstm_signal, forecast_lstm
from app.models.prophet_model import prophet_signal, forecast_prophet
from app.indicators.trend     import ema
from app.indicators.volatility import atr
from app.utils.logger import get_logger

logger = get_logger(__name__)

SIGNAL_SCORE = {"BUY": 1, "HOLD": 0, "SELL": -1}
SCORE_SIGNAL = {1: "BUY", 0: "HOLD", -1: "SELL"}


def ensemble_signal(df: pd.DataFrame) -> Dict[str, Any]:
    xgb_sig,    xgb_conf    = xgb_predict(df)
    lstm_sig,   lstm_conf   = lstm_signal(df)
    prophet_sig,prophet_conf= prophet_signal(df)

    votes = [SIGNAL_SCORE[xgb_sig], SIGNAL_SCORE[lstm_sig], SIGNAL_SCORE[prophet_sig]]
    score = sum(votes)
    final = SCORE_SIGNAL.get(max(-1, min(1, score)), "HOLD")
    confidence = round((xgb_conf * 0.5 + lstm_conf * 0.3 + prophet_conf * 0.2), 1)

    # Trade levels
    price = float(df["close"].iloc[-1])
    atr_v = float(atr(df).iloc[-1])
    sl_mult = 1.5 if final == "BUY" else -1.5
    tg_mult = 2.5 if final == "BUY" else -2.5
    stop  = price - sl_mult * atr_v
    targ  = price + tg_mult * atr_v

    # Signal reasons
    reasons = _build_reasons(df, xgb_sig, lstm_sig, prophet_sig)

    # 5-day forecast (blended)
    forecast = [
        round((a + b) / 2, 2)
        for a, b in zip(
            forecast_lstm(df, 5),
            forecast_prophet(df, 5),
        )
    ]

    return {
        "signal":       final,
        "confidence":   confidence,
        "entry":        round(price, 4),
        "target":       round(targ, 4),
        "stop_loss":    round(stop, 4),
        "reasons":      reasons,
        "lstm_vote":    lstm_sig,
        "xgb_vote":     xgb_sig,
        "prophet_vote": prophet_sig,
        "forecast":     forecast,
    }


def _build_reasons(df, xgb, lstm, prophet) -> list[str]:
    from app.indicators.momentum  import rsi
    from app.indicators.trend     import macd, ema
    reasons = []
    r = rsi(df["close"]).iloc[-1]
    if r < 35:   reasons.append(f"RSI at {r:.1f} — oversold territory (below 35)")
    elif r > 65: reasons.append(f"RSI at {r:.1f} — overbought territory (above 65)")
    else:        reasons.append(f"RSI at {r:.1f} — neutral momentum zone")

    macd_l, sig_l, _ = macd(df["close"])
    if macd_l.iloc[-1] > sig_l.iloc[-1]:
        reasons.append("MACD bullish crossover — momentum turning positive")
    else:
        reasons.append("MACD bearish crossover — momentum turning negative")

    ema20 = ema(df["close"], 20).iloc[-1]
    ema50 = ema(df["close"], 50).iloc[-1]
    price = df["close"].iloc[-1]
    if price > ema20 > ema50:
        reasons.append("Price above EMA20 & EMA50 — strong uptrend alignment")
    elif price < ema20 < ema50:
        reasons.append("Price below EMA20 & EMA50 — bearish trend structure")

    reasons.append(f"Model consensus: XGB={xgb}, LSTM={lstm}, Prophet={prophet}")
    return reasons
