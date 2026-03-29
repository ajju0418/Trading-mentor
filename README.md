# TradeMentor — AI-Powered Trading Education Platform

> 🎓 Learn trading with real market data, AI signals, and zero risk.
> 📊 Paper trade. Backtest strategies. Understand the market.
> 💡 100% Educational | 100% Free | No Real Money Involved

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📈 **Live Charts** | TradingView-style candlestick charts with indicator overlays |
| 🤖 **AI Signals** | LSTM + XGBoost + Prophet ensemble buy/sell predictions |
| 📊 **Technical Analysis** | 130+ indicators (RSI, MACD, Bollinger Bands, etc.) |
| 🔍 **Pattern Detection** | Auto-detect chart patterns (H&S, Cup & Handle, etc.) |
| 🎮 **Paper Trading** | Virtual portfolio simulator (no real money) |
| ⏮️ **Backtesting** | Test strategies against historical data |
| 📚 **Learn Mode** | Interactive lessons with live chart examples |
| 🌙 **Dark UI** | Beautiful glassmorphism dark trading interface |

---

## 🛠️ Tech Stack

**Frontend**: React 18 + TypeScript + TailwindCSS + Framer Motion + Lightweight Charts  
**Backend**: FastAPI + Python 3.11  
**ML**: TensorFlow (LSTM) + XGBoost + Prophet  
**Data**: yfinance + Binance API (all FREE, no subscriptions)  
**DB**: SQLite (zero setup)  

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Git

### 1. Clone & Setup Backend
```bash
git clone https://github.com/yourusername/tradementor.git
cd tradementor/backend

python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

pip install -r requirements.txt
```

### 2. Train ML Models (one-time)
```bash
python app/models/train_all.py
```
> This downloads historical data and trains all models. Takes ~10 minutes.

### 3. Start Backend
```bash
uvicorn app.main:app --reload --port 8000
```
API available at: http://localhost:8000  
Docs at: http://localhost:8000/docs

### 4. Setup & Start Frontend
```bash
cd ../frontend
npm install
npm run dev
```
App available at: http://localhost:5173

---

## 📁 Project Structure

```
tradementor/
├── frontend/          # React app (Vite + TypeScript)
├── backend/           # FastAPI Python server
│   ├── app/
│   │   ├── api/       # REST routes + WebSocket
│   │   ├── models/    # LSTM, XGBoost, Prophet
│   │   ├── indicators/# Technical analysis
│   │   ├── data/      # Data fetching + storage
│   │   └── strategies/# Trading strategies
├── data/              # Historical data cache
├── notebooks/         # Jupyter research notebooks
└── docs/              # Documentation
```

---

## 📖 Documentation

| File | Description |
|------|-------------|
| [PROJECT_PLAN.md](./PROJECT_PLAN.md) | Full project architecture & plan |
| [AGENT_SKILLS.md](./AGENT_SKILLS.md) | AI agent capabilities |
| [PLUGIN_REGISTRY.md](./PLUGIN_REGISTRY.md) | All plugins & dependencies |
| [ML_MODELS_SPEC.md](./ML_MODELS_SPEC.md) | ML model architectures |
| [UI_UX_DESIGN.md](./UI_UX_DESIGN.md) | Design system & screens |
| [FREE_DATA_SOURCES.md](./FREE_DATA_SOURCES.md) | Free data source guide |
| [SPRINT_TRACKER.md](./SPRINT_TRACKER.md) | 2-day development tracker |

---

## ⚠️ Disclaimer

> **This application is for EDUCATIONAL PURPOSES ONLY.**  
> All predictions are based on historical patterns and statistical models.  
> They should NOT be used for real financial trading decisions.  
> Markets are unpredictable. Past performance does not guarantee future results.  
> Always consult a licensed financial advisor before making investment decisions.

---

## 📄 License

MIT License — Free to use, modify, and distribute.
