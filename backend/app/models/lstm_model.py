"""
models/lstm_model.py — LSTM 5-day price forecaster
Falls back gracefully if TensorFlow is not installed.
"""

import numpy as np
import pandas as pd
import os
from typing import List, Tuple
from app.utils.logger import get_logger

logger = get_logger(__name__)
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "saved_models", "lstm_model.keras")
SEQ_LEN = 60


def _prepare_sequences(prices: np.ndarray, seq_len: int):
    X, y = [], []
    for i in range(seq_len, len(prices)):
        X.append(prices[i - seq_len:i])
        y.append(prices[i])
    return np.array(X)[..., np.newaxis], np.array(y)


def train_lstm(df: pd.DataFrame):
    try:
        import tensorflow as tf
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.layers import LSTM, Dense, Dropout
    except ImportError:
        logger.warning("TensorFlow not installed — LSTM forecast will use linear extrapolation")
        return None

    close = df["close"].values
    mn, mx = close.min(), close.max()
    norm = (close - mn) / (mx - mn + 1e-8)

    X, y = _prepare_sequences(norm, SEQ_LEN)
    split = int(len(X) * 0.9)
    X_train, X_val = X[:split], X[split:]
    y_train, y_val = y[:split], y[split:]

    model = Sequential([
        LSTM(64, return_sequences=True, input_shape=(SEQ_LEN, 1)),
        Dropout(0.2),
        LSTM(32),
        Dropout(0.2),
        Dense(1),
    ])
    model.compile(optimizer="adam", loss="mse")
    model.fit(X_train, y_train, epochs=10, batch_size=32, validation_data=(X_val, y_val), verbose=0)
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    model.save(MODEL_PATH)
    logger.info("LSTM model trained & saved")
    return model, mn, mx


def forecast_lstm(df: pd.DataFrame, days=5) -> List[float]:
    """Returns list of predicted prices for the next `days`."""
    close = df["close"].values
    if len(close) < SEQ_LEN:
        return _linear_forecast(close[-1], days)

    mn, mx = close.min(), close.max()
    norm   = (close - mn) / (mx - mn + 1e-8)

    try:
        import tensorflow as tf
        if os.path.exists(MODEL_PATH):
            model = tf.keras.models.load_model(MODEL_PATH)
        else:
            result = train_lstm(df)
            if result is None:
                return _linear_forecast(close[-1], days)
            model, mn, mx = result

        seq = norm[-SEQ_LEN:].reshape(1, SEQ_LEN, 1)
        preds = []
        for _ in range(days):
            p = model.predict(seq, verbose=0)[0, 0]
            preds.append(float(p * (mx - mn) + mn))
            seq = np.roll(seq, -1, axis=1)
            seq[0, -1, 0] = p
        return preds
    except Exception as e:
        logger.error(f"LSTM forecast error: {e}")
        return _linear_forecast(close[-1], days)


def _linear_forecast(last_price: float, days: int) -> List[float]:
    """Simple drift-based fallback."""
    return [last_price * (1 + 0.003 * (i + 1)) for i in range(days)]


def lstm_signal(df: pd.DataFrame) -> Tuple[str, float]:
    forecast = forecast_lstm(df, 5)
    if not forecast:
        return "HOLD", 60.0
    ret = (forecast[-1] - df["close"].iloc[-1]) / df["close"].iloc[-1]
    if   ret >  0.02: return "BUY",  min(65 + ret * 200, 90)
    elif ret < -0.02: return "SELL", min(65 + abs(ret) * 200, 90)
    else:             return "HOLD", 55.0
