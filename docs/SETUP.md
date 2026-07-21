# 🚀 TradeMentor — Setup & Run Guide

> AI-Powered Trading Education Platform | 100% Free | No Paid APIs

---

## ⚡ Quick Start (Windows)

### Option A — One-Click Start
```bat
Double-click: start.bat
```
This installs all dependencies and launches both servers automatically.

---

### Option B — Manual Start

#### 1. Backend (Python 3.11+)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
✅ API running at: http://localhost:8000  
✅ Swagger docs:   http://localhost:8000/docs

#### 2. Frontend (Node.js 18+)
```bash
cd frontend
npm install
npm run dev
```
✅ App running at: http://localhost:5173

---

## 🏗️ Requirements

| Tool      | Version | Install |
|-----------|---------|---------|
| Python    | 3.11+   | https://python.org |
| Node.js   | 18+     | https://nodejs.org |
| pip       | latest  | bundled with Python |
| npm       | latest  | bundled with Node.js |

---

## 📡 Live Market Data — How it Works

### Without Backend (Frontend-only mode)
The frontend has a **built-in mock simulation** engine:
- Prices tick every 800ms using **Geometric Brownian Motion**
- Realistic bid/ask spreads, OHLC tracking, volume simulation
- Works 100% offline — no API needed
- All charts, signals, and portfolios work in mock mode

### With Backend Running
When the backend is live:
- **yfinance** fetches real historical OHLCV data from Yahoo Finance (free, no key)
- **Binance public API** streams crypto prices (no key needed, 1200 req/min)
- **WebSocket** at `ws://localhost:8000/ws/live/{symbol}` streams live ticks
- SQLite caches historical data locally (avoids repeated fetches)
- All AI signals (XGBoost, LSTM fallback, Prophet fallback) run server-side

### Data Flow
```
yfinance (Yahoo Finance) ──► fetcher.py ──► SQLite cache ──► /api/market/ohlcv/{symbol}
                                                              │
Binance Public API ──────────────────────────────────────► WS /ws/live/{symbol}
                                                              │
Both fallback to ──────────────────────────────────────────► Mock OHLCV generator
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/market/ohlcv/{symbol}` | Historical OHLCV bars |
| GET | `/api/market/quote/{symbol}` | Latest quote |
| GET | `/api/market/indicators/{symbol}` | All technical indicators |
| GET | `/api/signal/{symbol}` | AI Buy/Sell/Hold signal |
| GET | `/api/predict/{symbol}` | 5-day price forecast |
| POST | `/api/backtest` | Run strategy backtest |
| GET | `/api/simulator/portfolio` | Paper portfolio state |
| POST | `/api/simulator/open` | Open a paper trade |
| POST | `/api/simulator/close` | Close a paper trade |
| WS | `/ws/live/{symbol}` | Live price stream |

---

## 📁 Environment Variables

### backend/.env
```
APP_NAME=TradeMentor
DEBUG=true
CORS_ORIGINS=["http://localhost:5173"]
ALPHA_VANTAGE_KEY=demo
```

### frontend/.env
```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

---

## ⚠️ Educational Disclaimer
> This app is **purely for educational purposes**.  
> All predictions are based on historical patterns and **must NOT** be used for real trading.  
> Markets are unpredictable. Consult a licensed financial advisor.
