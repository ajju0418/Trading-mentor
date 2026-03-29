"""
models/xgb_model.py — XGBoost Buy/Sell/Hold classifier
Trains on technical indicators and outputs signal probability.
"""

import numpy as np
import pandas as pd
import os
import pickle
from typing import Tuple

from app.indicators.trend     import ema, macd, adx
from app.indicators.momentum  import rsi, stochastic, williams_r
from app.indicators.volatility import bollinger_bands, atr
from app.indicators.volume    import obv, vwap
from app.utils.logger import get_logger

logger = get_logger(__name__)
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "saved_models", "xgb_signal.pkl")


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    feat = pd.DataFrame(index=df.index)
    feat["rsi"]    = rsi(df["close"])
    feat["macd"], feat["macd_signal"], feat["macd_hist"] = macd(df["close"])
    feat["ema20"]  = ema(df["close"], 20)
    feat["ema50"]  = ema(df["close"], 50)
    feat["ema_ratio"] = feat["ema20"] / feat["ema50"]
    bb_u, bb_m, bb_l = bollinger_bands(df["close"])
    feat["bb_pos"] = (df["close"] - bb_l) / (bb_u - bb_l).replace(0, np.nan)
    feat["atr"]    = atr(df)
    feat["adx"]    = adx(df)
    stoch_k, stoch_d = stochastic(df)
    feat["stoch_k"] = stoch_k
    feat["stoch_d"] = stoch_d
    feat["will_r"]  = williams_r(df)
    feat["obv_norm"]= obv(df).pct_change()
    feat["rel_vol"] = df["volume"] / df["volume"].rolling(20).mean()
    feat["return_1"] = df["close"].pct_change(1)
    feat["return_5"] = df["close"].pct_change(5)
    return feat.dropna()


def _make_labels(df: pd.DataFrame, horizon=5, threshold=0.015) -> pd.Series:
    future_ret = df["close"].shift(-horizon) / df["close"] - 1
    labels = pd.Series(1, index=future_ret.index)  # 1 = HOLD
    labels[future_ret >  threshold] = 2  # BUY
    labels[future_ret < -threshold] = 0  # SELL
    return labels


def train_xgb(df: pd.DataFrame):
    try:
        from xgboost import XGBClassifier
    except ImportError:
        logger.warning("xgboost not installed — using rule-based signal")
        return None

    features = build_features(df)
    labels   = _make_labels(df.loc[features.index])
    common   = features.index.intersection(labels.dropna().index)
    X, y = features.loc[common], labels.loc[common]
    X = X.replace([np.inf, -np.inf], np.nan).dropna()
    y = y.loc[X.index]

    clf = XGBClassifier(n_estimators=200, max_depth=4, learning_rate=0.05, use_label_encoder=False, eval_metric="mlogloss")
    clf.fit(X, y)
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(clf, f)
    logger.info("XGBoost model trained & saved")
    return clf


def predict_signal(df: pd.DataFrame) -> Tuple[str, float]:
    """Returns (signal: BUY/SELL/HOLD, confidence: 0-100)"""
    try:
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, "rb") as f:
                clf = pickle.load(f)
        else:
            clf = train_xgb(df)
            if clf is None:
                return _rule_based_signal(df)

        features = build_features(df)
        if features.empty:
            return _rule_based_signal(df)
        X = features.iloc[[-1]].replace([np.inf, -np.inf], np.nan).fillna(0)
        proba = clf.predict_proba(X)[0]
        label_map = {0: "SELL", 1: "HOLD", 2: "BUY"}
        pred = int(clf.predict(X)[0])
        return label_map[pred], float(round(max(proba) * 100, 1))
    except Exception as e:
        logger.error(f"XGBoost predict error: {e}")
        return _rule_based_signal(df)


def _rule_based_signal(df: pd.DataFrame) -> Tuple[str, float]:
    """Simple rule-based fallback."""
    close = df["close"]
    r     = rsi(close).iloc[-1]
    macd_l, sig_l, _ = macd(close)
    score = 0
    if r < 35:    score += 2
    elif r > 65:  score -= 2
    if macd_l.iloc[-1] > sig_l.iloc[-1]:  score += 1
    else: score -= 1
    ema20 = ema(close, 20).iloc[-1]
    ema50 = ema(close, 50).iloc[-1]
    if ema20 > ema50: score += 1
    else: score -= 1

    if   score >= 2:  return "BUY",  60 + min(score * 5, 25)
    elif score <= -2: return "SELL", 60 + min(abs(score) * 5, 25)
    else:             return "HOLD", 55 + abs(score) * 5
