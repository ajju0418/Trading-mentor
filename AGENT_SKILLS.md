# 🤖 AI Agent Skills & Capabilities

> This file defines all the AI agent skill modules used in TradeMentor.
> Each skill represents a specialized capability the system can invoke.

---

## 🧠 AGENT REGISTRY

### 1. 📈 `DataFetcherAgent`
**Role**: Fetches and manages all market data  
**Trigger**: On app load, on symbol search, on interval change

**Skills**:
- `fetch_historical_ohlcv(symbol, period, interval)` — Pull candle data from yfinance
- `fetch_live_price(symbol)` — Real-time price via Binance WebSocket / yfinance
- `fetch_crypto_data(symbol, exchange)` — Crypto data via CCXT (free)
- `cache_to_sqlite(data, symbol)` — Store locally to avoid re-fetching
- `clean_data(df)` — Handle missing values, outliers, normalize

**Free Data Sources Used**:
```
yfinance        → Stocks (AAPL, TSLA, MSFT, NIFTY, etc.)
Binance API     → Crypto (BTC, ETH, BNB, etc.) — No API key needed
Stooq           → Backup stock data
```

---

### 2. 📊 `IndicatorAgent`
**Role**: Computes all technical indicators on OHLCV data  
**Library**: `pandas-ta` (130+ indicators, 100% free)

**Skills**:
#### Trend Indicators
- `compute_sma(df, window)` — Simple Moving Average
- `compute_ema(df, window)` — Exponential Moving Average
- `compute_macd(df)` — MACD Line, Signal, Histogram
- `compute_adx(df)` — Average Directional Index
- `compute_supertrend(df)` — Supertrend indicator

#### Momentum Indicators
- `compute_rsi(df, window=14)` — Relative Strength Index
- `compute_stochastic(df)` — Stochastic Oscillator
- `compute_williams_r(df)` — Williams %R
- `compute_cci(df)` — Commodity Channel Index

#### Volatility Indicators
- `compute_bollinger_bands(df)` — Upper, Middle, Lower bands
- `compute_atr(df)` — Average True Range
- `compute_keltner_channels(df)` — Keltner Channels

#### Volume Indicators
- `compute_obv(df)` — On-Balance Volume
- `compute_vwap(df)` — Volume Weighted Average Price
- `compute_mfi(df)` — Money Flow Index

---

### 3. 🔍 `PatternRecognitionAgent`
**Role**: Detects classic chart patterns using algorithmic detection  
**Library**: Custom + TA-Lib (optional, free)

**Skills**:
- `detect_head_and_shoulders(df)` — Reversal pattern
- `detect_double_top_bottom(df)` — Reversal pattern
- `detect_cup_and_handle(df)` — Continuation pattern
- `detect_flag_pennant(df)` — Continuation pattern
- `detect_triangles(df)` — Ascending, Descending, Symmetrical
- `detect_wedge(df)` — Rising/Falling wedge
- `detect_candlestick_patterns(df)` — Doji, Hammer, Engulfing, Shooting Star

**Output Format**:
```json
{
  "pattern": "Head and Shoulders",
  "type": "bearish_reversal",
  "confidence": 87.5,
  "entry_zone": 185.20,
  "target": 172.00,
  "stop_loss": 190.50,
  "explanation": "A Head and Shoulders pattern suggests a trend reversal from bullish to bearish..."
}
```

---

### 4. 🧬 `MLPredictionAgent`
**Role**: Runs trained ML models to predict price movement & signals  
**Models**: All trained on free historical data

**Skills**:

#### LSTM Model
- `predict_next_n_prices(symbol, n=5)` — Predict next N candles
- `get_price_direction(symbol)` — UP / DOWN / NEUTRAL
- `get_lstm_confidence()` — Confidence % of prediction

#### XGBoost Classifier
- `classify_signal(df)` — BUY / SELL / HOLD
- `get_signal_confidence()` — Probability score
- `get_feature_importance()` — Which indicators drove the signal

#### Prophet Model
- `forecast_trend(symbol, days=30)` — 30-day trend forecast
- `detect_seasonality(symbol)` — Weekly/monthly patterns
- `get_support_resistance(df)` — Key price levels

#### Ensemble Voting
- `get_final_signal(symbol)` — Combines all models (majority vote)
- `get_signal_explanation(symbol)` — Human-readable reasoning

**Output Format**:
```json
{
  "symbol": "AAPL",
  "signal": "BUY",
  "confidence": 78.3,
  "models_voted": {
    "lstm": "BUY",
    "xgboost": "BUY", 
    "prophet": "HOLD"
  },
  "reasons": [
    "RSI crossed above 30 (oversold recovery)",
    "MACD bullish crossover detected",
    "Price bounced off 200-day EMA support",
    "Volume spike confirms buying pressure"
  ],
  "entry_price": 185.50,
  "target_price": 195.00,
  "stop_loss": 181.00,
  "risk_reward_ratio": 2.3
}
```

---

### 5. 🎯 `StrategyAgent`
**Role**: Applies pre-built trading strategies and generates trade setups  

**Skills**:
- `run_swing_strategy(df)` — Swing trading (2-10 day holds)
- `run_scalping_strategy(df)` — Short-term (minutes to hours)
- `run_trend_following(df)` — Follow the dominant trend
- `run_mean_reversion(df)` — Trade back to mean price
- `calculate_position_size(capital, risk_pct, stop_loss)` — Position sizing
- `calculate_risk_reward(entry, target, stop)` — R:R ratio

---

### 6. 📉 `BacktesterAgent`
**Role**: Tests strategies against historical data and reports performance  

**Skills**:
- `run_backtest(strategy, symbol, period)` — Execute historical backtest
- `calculate_metrics(trades)` — Performance metrics
  - Win Rate, Total Return, Sharpe Ratio
  - Max Drawdown, Profit Factor
  - Average Win vs Average Loss
- `plot_equity_curve(trades)` — Visual equity growth chart
- `generate_trade_log(trades)` — Detailed trade-by-trade breakdown

---

### 7. 💼 `SimulatorAgent`
**Role**: Manages the paper trading portfolio  

**Skills**:
- `place_paper_trade(symbol, direction, qty)` — Simulate a trade
- `close_position(trade_id)` — Close open position
- `get_portfolio_value()` — Current portfolio worth
- `get_open_positions()` — List of open trades
- `get_pnl_summary()` — Profit & Loss breakdown
- `reset_portfolio()` — Start fresh with $10,000

---

### 8. 📚 `LearningAgent`
**Role**: Provides educational content and explanations  

**Skills**:
- `explain_indicator(name)` — What is RSI? How to use it?
- `explain_pattern(name)` — Pattern description + image example
- `explain_signal(signal_obj)` — Why did the model say BUY?
- `get_beginner_lesson(topic)` — Step-by-step lesson content
- `quiz_student(topic)` — Generate quiz questions
- `get_tip_of_the_day()` — Daily trading wisdom

---

## 🔌 Agent Communication Flow

```
User Action (search AAPL)
        ↓
DataFetcherAgent.fetch_historical_ohlcv("AAPL", "1y", "1d")
        ↓
IndicatorAgent.compute_all_indicators(df)
PatternRecognitionAgent.detect_all_patterns(df)  [parallel]
        ↓
MLPredictionAgent.get_final_signal("AAPL")
        ↓
StrategyAgent.get_trade_setup(signal)
        ↓
LearningAgent.explain_signal(signal)
        ↓
Frontend renders: Chart + Signal + Explanation
```

---

## 🛠️ Agent Configuration

```python
AGENT_CONFIG = {
    "data_refresh_interval": 60,      # seconds (live price refresh)
    "ml_retrain_interval": "weekly",   # Retrain models weekly
    "cache_expiry": 3600,              # Cache data for 1 hour
    "default_symbols": [               # Pre-loaded symbols
        "AAPL", "TSLA", "MSFT", "GOOGL",  # US Stocks
        "BTC-USD", "ETH-USD",              # Crypto
        "^NSEI", "RELIANCE.NS"             # Indian Market
    ],
    "paper_trade_capital": 10000,      # Starting virtual capital
    "risk_per_trade": 0.02,            # 2% risk per trade
}
```
