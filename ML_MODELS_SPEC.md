# 🧠 ML Models Specification — TradeMentor

> All models trained on FREE historical data using open-source libraries

---

## Model 1: LSTM Price Predictor 🔮

**Purpose**: Predict next N candle closing prices  
**Library**: TensorFlow / Keras  
**Input**: 60-day window of OHLCV + indicators  
**Output**: Next 5 predicted prices + direction confidence

### Architecture
```
Input Layer     → (60, 15) — 60 timesteps, 15 features
LSTM Layer 1    → 128 units, return_sequences=True, Dropout(0.2)
LSTM Layer 2    → 64 units,  return_sequences=False, Dropout(0.2)
Dense Layer 1   → 32 units, activation='relu'
Dense Output    → 5 units (next 5 prices)
```

### Features (15)
```
OHLCV (5): Open, High, Low, Close, Volume
Indicators (10): RSI, MACD, Signal, BB_upper, BB_lower,
                 EMA_20, EMA_50, ATR, OBV, VWAP
```

### Training Config
```python
LSTM_CONFIG = {
    "lookback_window": 60,
    "forecast_horizon": 5,
    "epochs": 50,
    "batch_size": 32,
    "optimizer": "adam",
    "loss": "mse",
    "train_split": 0.8,
    "validation_split": 0.1,
}
```

---

## Model 2: XGBoost Signal Classifier 🌲

**Purpose**: Classify each candle as BUY / SELL / HOLD  
**Library**: XGBoost  
**Input**: Technical indicator values  
**Output**: Signal class + probability scores

### Features (20+)
```python
FEATURES = [
    # Price action
    "returns_1d", "returns_5d", "returns_20d",
    
    # Trend
    "ema_diff_20_50",    # EMA20 - EMA50 (positive = bullish)
    "macd_histogram",
    "adx",
    "supertrend_dir",
    
    # Momentum
    "rsi",
    "stoch_k", "stoch_d",
    "williams_r",
    
    # Volatility
    "bb_position",       # Where price is in Bollinger Band
    "atr_pct",
    
    # Volume
    "volume_ratio",      # Current vol / 20-day avg vol
    "obv_slope",
    
    # Patterns
    "doji", "hammer", "engulfing",
    "support_distance", "resistance_distance"
]
```

### Label Generation (Auto-labeling training data)
```python
def generate_labels(df, horizon=5, threshold=0.02):
    """
    BUY  (2): Price goes UP >2% in next 5 candles
    SELL (0): Price goes DOWN >2% in next 5 candles  
    HOLD (1): Price stays within ±2%
    """
    future_return = df['close'].shift(-horizon) / df['close'] - 1
    labels = np.where(future_return > threshold, 2,
             np.where(future_return < -threshold, 0, 1))
    return labels
```

### Model Config
```python
XGB_CONFIG = {
    "n_estimators": 500,
    "max_depth": 6,
    "learning_rate": 0.05,
    "subsample": 0.8,
    "colsample_bytree": 0.8,
    "use_label_encoder": False,
    "eval_metric": "mlogloss",
    "early_stopping_rounds": 50,
}
```

---

## Model 3: Prophet Trend Forecaster 📅

**Purpose**: Long-term trend + seasonality forecasting  
**Library**: Facebook Prophet (Meta, open-source)  
**Input**: Daily closing prices  
**Output**: 30/60/90 day forecast with confidence intervals

### Config
```python
PROPHET_CONFIG = {
    "changepoint_prior_scale": 0.05,
    "seasonality_mode": "multiplicative",
    "yearly_seasonality": True,
    "weekly_seasonality": True,
    "daily_seasonality": False,
    "forecast_days": 30,
}
```

### Output Columns
```
ds       → Date
yhat     → Predicted price (median)
yhat_lower → Lower confidence bound
yhat_upper → Upper confidence bound
trend    → Underlying trend component
weekly   → Day-of-week seasonality
yearly   → Annual seasonality
```

---

## Model 4: Ensemble Voting System 🎯

**Purpose**: Combine all model predictions for final signal

```python
def get_ensemble_signal(symbol: str) -> dict:
    """Majority vote from all models"""
    
    lstm_signal    = lstm_model.predict(symbol)     # UP/DOWN
    xgb_signal     = xgb_model.predict(symbol)      # BUY/SELL/HOLD
    prophet_trend  = prophet_model.trend(symbol)    # BULLISH/BEARISH/NEUTRAL
    
    # Technical confirmation
    rsi_signal     = "BUY" if rsi < 30 else ("SELL" if rsi > 70 else "HOLD")
    macd_signal    = "BUY" if macd_cross_up else ("SELL" if macd_cross_down else "HOLD")
    
    # Weighted voting
    votes = {
        "BUY":  0,
        "SELL": 0,
        "HOLD": 0
    }
    
    weights = {
        "lstm":    0.25,
        "xgb":     0.30,
        "prophet": 0.15,
        "rsi":     0.15,
        "macd":    0.15,
    }
    
    # Calculate confidence
    final_signal = max(votes, key=votes.get)
    confidence = votes[final_signal] / sum(weights.values()) * 100
    
    return {
        "signal":     final_signal,
        "confidence": round(confidence, 1),
        "models":     {"lstm": lstm_signal, "xgb": xgb_signal, "prophet": prophet_trend},
        "reasons":    generate_human_explanation(final_signal, indicators)
    }
```

---

## 📊 Model Performance Targets

| Model | Accuracy Target | Metric |
|-------|----------------|--------|
| LSTM | <5% MAPE | Mean Absolute % Error |
| XGBoost | >65% | Signal Classification Accuracy |
| Prophet | <8% MAPE | Trend Forecast Error |
| Ensemble | >70% | Overall Signal Accuracy |

> ⚠️ **Note for students**: Even 70% accuracy doesn't mean 70% profit.
> Market conditions change. Always use proper risk management.
