# ⚡ 2-Day Sprint — Task Tracker

> Constraints: FREE tools only | 2 Days | Beautiful UI | Smooth UX

---

## 🗓️ DAY 1 — Backend Foundation

### ✅ Hour 1-2: Project Setup
- [ ] Create folder structure
- [ ] Initialize Python venv
- [ ] Install all backend packages
- [ ] Initialize React Vite project
- [ ] Setup .env files
- [ ] Setup Docker (optional for Day 2)

### ✅ Hour 3-4: Data Pipeline
- [ ] `DataFetcherAgent` — yfinance integration
- [ ] Fetch OHLCV for: AAPL, TSLA, BTC-USD, ETH-USD, ^NSEI
- [ ] SQLite storage setup
- [ ] Data cleaning & normalization
- [ ] Binance WebSocket for live crypto prices

### ✅ Hour 5-6: Technical Indicators
- [ ] Install pandas-ta
- [ ] Compute: RSI, MACD, Bollinger Bands, EMA(20,50)
- [ ] Compute: ATR, ADX, OBV, VWAP, Stochastic
- [ ] Candlestick pattern detection
- [ ] Package all in `IndicatorAgent`

### ✅ Hour 7-8: ML Models
- [ ] Prepare training dataset (features + labels)
- [ ] Train XGBoost classifier (BUY/SELL/HOLD)
- [ ] Train LSTM price predictor (5-day forecast)
- [ ] Quick Prophet trend model
- [ ] Save models with joblib/keras
- [ ] Build ensemble voting logic

### ✅ Hour 9-10: FastAPI Backend
- [ ] `GET /api/market/{symbol}` — OHLCV data
- [ ] `GET /api/indicators/{symbol}` — All indicators
- [ ] `GET /api/signal/{symbol}` — AI signal
- [ ] `GET /api/predict/{symbol}` — Price prediction
- [ ] `POST /api/backtest` — Run backtest
- [ ] `WebSocket /ws/live/{symbol}` — Live prices
- [ ] CORS setup for frontend

---

## 🗓️ DAY 2 — Frontend + Integration

### ✅ Hour 1-2: React Foundation
- [ ] Vite + TypeScript + TailwindCSS setup
- [ ] Global dark theme (CSS variables)
- [ ] Sidebar navigation component
- [ ] Navbar with symbol search
- [ ] Router setup (6 pages)
- [ ] Zustand stores setup
- [ ] Axios API service setup

### ✅ Hour 3-4: Dashboard + Charts
- [ ] Candlestick chart (lightweight-charts)
- [ ] Indicator overlays (EMA, BB)
- [ ] Signal markers (BUY/SELL arrows)
- [ ] Stock cards (price, change %)
- [ ] RSI/MACD sub-charts
- [ ] Live price WebSocket hook

### ✅ Hour 5-6: AI Signal UI
- [ ] Signal badge component (BUY/SELL/HOLD + %)
- [ ] Prediction card (entry/target/stop)
- [ ] Model breakdown (LSTM, XGB, Prophet votes)
- [ ] Reason list (why AI said BUY)
- [ ] Pattern detection display
- [ ] Animate signal cards (Framer Motion)

### ✅ Hour 7: Paper Trading Simulator
- [ ] Portfolio value display
- [ ] Trade form (symbol, action, qty)
- [ ] Open positions table
- [ ] Trade history
- [ ] P&L calculation
- [ ] "Follow AI Signal" button

### ✅ Hour 8: Backtest Page
- [ ] Strategy selector dropdown
- [ ] Date range picker
- [ ] Run backtest → loading animation
- [ ] Results dashboard (metrics cards)
- [ ] Equity curve chart (Recharts)
- [ ] Trade log table

### ✅ Hour 9: Learn Page
- [ ] Lesson cards grid
- [ ] Beginner / Intermediate / Advanced tracks
- [ ] Individual lesson view
- [ ] Indicator explainer modal
- [ ] Pattern guide with images

### ✅ Hour 10: Polish & Final Integration
- [ ] Page transition animations (Framer Motion)
- [ ] Skeleton loaders everywhere
- [ ] Toast notifications (react-hot-toast)
- [ ] Error handling
- [ ] Mobile responsive check
- [ ] Final end-to-end test
- [ ] README.md update

---

## 🚨 Scope Management (If Running Out of Time)

### Must Have (P0)
- Dashboard with live chart
- AI Buy/Sell signals
- Paper trading simulator
- Basic learn page

### Should Have (P1)
- Backtest engine
- Pattern recognition
- Indicator explanations

### Nice to Have (P2)
- Prophet forecasting
- Mobile responsive
- Multiple strategy comparison

---

## 🔧 Quick Commands Reference

```bash
# Start backend
cd backend && uvicorn app.main:app --reload --port 8000

# Start frontend
cd frontend && npm run dev

# Train models (run once)
cd backend && python app/models/train_all.py

# Run with Docker
docker-compose up --build
```

---

## 📊 Progress Dashboard

| Component | Status | Est. Time |
|-----------|--------|-----------|
| Data Pipeline | ⬜ TODO | 2h |
| Indicators | ⬜ TODO | 1h |
| ML Models | ⬜ TODO | 3h |
| FastAPI | ⬜ TODO | 2h |
| React Setup | ⬜ TODO | 1h |
| Dashboard UI | ⬜ TODO | 2h |
| Signal UI | ⬜ TODO | 1h |
| Simulator | ⬜ TODO | 1h |
| Backtest | ⬜ TODO | 1h |
| Learn Page | ⬜ TODO | 1h |
| Polish | ⬜ TODO | 2h |
| **TOTAL** | | **~17h** |
