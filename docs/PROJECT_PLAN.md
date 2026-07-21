# 📊 TradeMentor — AI-Powered Trading Education Platform

> **Purpose**: 100% Educational | Free & Open Source | No Paid APIs | 2-Day Sprint

---

## 🎯 Vision
Build an AI-powered trading education application that teaches students how to trade using:
- Historical market data (free sources)
- Technical analysis patterns & indicators
- ML-based Buy/Sell signal predictions
- Paper trading simulator (no real money)
- Beautiful, interactive, modern UI/UX

---

## ⚡ Constraints & Rules
| Constraint | Solution |
|-----------|---------|
| ✅ **Free of Cost** | yfinance, Binance public API, Alpha Vantage free tier |
| ✅ **2-Day Deadline** | Focus on core features, use pre-built libraries |
| ✅ **No Paid Subscriptions** | All open-source tools only |
| ✅ **Beautiful UI** | React + TailwindCSS + Framer Motion + ApexCharts |
| ✅ **Smooth UX** | Skeleton loaders, animations, responsive design |
| ✅ **Educational** | Tooltips, explanations, signal reasoning |

---

## 🏗️ Final Tech Stack (All FREE)

### Frontend
| Tool | Version | Purpose |
|------|---------|---------|
| React | 18.x | UI Framework |
| TypeScript | 5.x | Type safety |
| TailwindCSS | 3.x | Utility-first styling |
| Framer Motion | 10.x | Animations |
| ApexCharts / Lightweight Charts | latest | Candlestick charts |
| React Router | 6.x | Page navigation |
| Zustand | 4.x | State management |
| Axios | 1.x | API calls |
| Socket.io-client | 4.x | Real-time data |
| Lucide React | latest | Icons |

### Backend
| Tool | Version | Purpose |
|------|---------|---------|
| Python | 3.11+ | Language |
| FastAPI | 0.100+ | REST API |
| Uvicorn | latest | ASGI server |
| yfinance | 0.2+ | Free stock data |
| pandas-ta | latest | 130+ technical indicators |
| scikit-learn | 1.3+ | ML models |
| XGBoost | 1.7+ | Buy/Sell classifier |
| TensorFlow/Keras | 2.13+ | LSTM model |
| Prophet | 1.1+ | Trend forecasting |
| websockets | 11.x | Live price feeds |
| SQLite | built-in | Database (no setup) |
| Redis (optional) | 7.x | Caching (via Docker) |

---

## 📁 Full Project Structure
```
trading-edu-app/
│
├── 📁 frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── 📁 components/
│   │   │   ├── charts/
│   │   │   │   ├── CandlestickChart.tsx
│   │   │   │   ├── IndicatorOverlay.tsx
│   │   │   │   └── SignalMarkers.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── StockCard.tsx
│   │   │   │   ├── SignalBadge.tsx
│   │   │   │   ├── PredictionCard.tsx
│   │   │   │   └── MarketOverview.tsx
│   │   │   ├── simulator/
│   │   │   │   ├── Portfolio.tsx
│   │   │   │   ├── TradeForm.tsx
│   │   │   │   └── TradeHistory.tsx
│   │   │   ├── learning/
│   │   │   │   ├── LessonCard.tsx
│   │   │   │   ├── IndicatorExplainer.tsx
│   │   │   │   └── PatternGuide.tsx
│   │   │   └── ui/
│   │   │       ├── Navbar.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       ├── Loader.tsx
│   │   │       ├── Tooltip.tsx
│   │   │       └── Badge.tsx
│   │   ├── 📁 pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Analyze.tsx
│   │   │   ├── Simulator.tsx
│   │   │   ├── Backtest.tsx
│   │   │   ├── Learn.tsx
│   │   │   └── Settings.tsx
│   │   ├── 📁 services/
│   │   │   ├── api.ts
│   │   │   ├── websocket.ts
│   │   │   └── formatters.ts
│   │   ├── 📁 store/
│   │   │   ├── useMarketStore.ts
│   │   │   ├── usePortfolioStore.ts
│   │   │   └── useSettingsStore.ts
│   │   ├── 📁 hooks/
│   │   │   ├── useLivePrice.ts
│   │   │   ├── useSignals.ts
│   │   │   └── useBacktest.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── 📁 backend/
│   ├── 📁 app/
│   │   ├── main.py                # FastAPI entry point
│   │   ├── 📁 api/
│   │   │   ├── routes/
│   │   │   │   ├── market.py      # Stock/crypto data endpoints
│   │   │   │   ├── signals.py     # Buy/Sell signals
│   │   │   │   ├── predict.py     # ML predictions
│   │   │   │   ├── backtest.py    # Backtesting engine
│   │   │   │   ├── simulator.py   # Paper trading
│   │   │   │   └── learn.py       # Learning content
│   │   │   └── websocket.py       # Live price WebSocket
│   │   ├── 📁 models/
│   │   │   ├── lstm_model.py      # LSTM price predictor
│   │   │   ├── xgb_model.py       # XGBoost signal classifier
│   │   │   ├── prophet_model.py   # Trend forecasting
│   │   │   └── ensemble.py        # Combined model voting
│   │   ├── 📁 indicators/
│   │   │   ├── trend.py           # SMA, EMA, MACD, ADX
│   │   │   ├── momentum.py        # RSI, Stochastic, Williams%R
│   │   │   ├── volatility.py      # Bollinger Bands, ATR
│   │   │   ├── volume.py          # OBV, VWAP
│   │   │   └── patterns.py        # Chart pattern detection
│   │   ├── 📁 data/
│   │   │   ├── fetcher.py         # yfinance data fetcher
│   │   │   ├── processor.py       # Data cleaning & normalization
│   │   │   └── storage.py         # SQLite storage
│   │   ├── 📁 strategies/
│   │   │   ├── swing_trading.py
│   │   │   ├── scalping.py
│   │   │   ├── trend_following.py
│   │   │   └── mean_reversion.py
│   │   ├── 📁 backtester/
│   │   │   ├── engine.py          # Core backtest engine
│   │   │   └── metrics.py         # Sharpe, Drawdown, Win rate
│   │   └── 📁 utils/
│   │       ├── config.py
│   │       └── logger.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── 📁 data/
│   ├── historical/                # Cached historical data (CSV)
│   └── saved_models/              # Trained ML model files
│
├── 📁 notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_indicator_analysis.ipynb
│   ├── 03_lstm_training.ipynb
│   ├── 04_xgboost_training.ipynb
│   └── 05_backtesting_analysis.ipynb
│
├── 📁 docs/
│   ├── API_REFERENCE.md
│   ├── TRADING_CONCEPTS.md
│   └── ARCHITECTURE.md
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 2-Day Sprint Plan

### 🗓️ DAY 1 — Backend + Data + ML
| Time | Task | Status |
|------|------|--------|
| 9:00-10:00 | Project setup, install dependencies | ⬜ |
| 10:00-12:00 | Data pipeline (yfinance + SQLite) | ⬜ |
| 12:00-13:00 | Technical indicators (pandas-ta) | ⬜ |
| 14:00-16:00 | ML Models (XGBoost + LSTM training) | ⬜ |
| 16:00-18:00 | FastAPI routes + WebSocket | ⬜ |
| 18:00-19:00 | Backtesting engine | ⬜ |

### 🗓️ DAY 2 — Frontend + Integration + Polish
| Time | Task | Status |
|------|------|--------|
| 9:00-10:00 | React setup (Vite + Tailwind + Router) | ⬜ |
| 10:00-12:00 | Dashboard + Candlestick charts | ⬜ |
| 12:00-13:00 | Signal visualization + AI predictions | ⬜ |
| 14:00-16:00 | Paper trading simulator UI | ⬜ |
| 16:00-17:00 | Learning modules UI | ⬜ |
| 17:00-18:00 | Animations + UI polish | ⬜ |
| 18:00-19:00 | Full integration testing | ⬜ |

---

## 🆓 Free Data Sources
| Source | What it provides | Limit |
|--------|-----------------|-------|
| **yfinance** | Stock historical + live | Unlimited (unofficial) |
| **Binance Public API** | Crypto OHLCV + live | 1200 req/min |
| **Alpha Vantage** | Stocks + Forex | 25 req/day (free key) |
| **Stooq** | Global stocks historical | Unlimited |
| **FRED** | Economic indicators | Free |

---

## ⚠️ Educational Disclaimer
> This application is **purely for educational purposes**.
> All predictions are based on historical patterns and should **NOT** be used for real trading decisions.
> Markets are unpredictable. Always consult a licensed financial advisor.
