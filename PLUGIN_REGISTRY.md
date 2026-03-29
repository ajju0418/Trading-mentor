# 🔌 Plugin Registry — TradeMentor

> All plugins are FREE, open-source, and require no paid subscriptions.
> Each plugin extends the core system with specialized capabilities.

---

## 📦 FRONTEND PLUGINS

### 🎨 UI & Styling
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **TailwindCSS** | `tailwindcss` | Utility CSS framework | ✅ |
| **Framer Motion** | `framer-motion` | Animations & transitions | ✅ |
| **Lucide React** | `lucide-react` | Beautiful icon library | ✅ |
| **React Hot Toast** | `react-hot-toast` | Notification toasts | ✅ |
| **Headless UI** | `@headlessui/react` | Accessible UI primitives | ✅ |

### 📊 Charting
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **Lightweight Charts** | `lightweight-charts` | TradingView-style candlesticks | ✅ |
| **ApexCharts** | `react-apexcharts` | Multi-series charts | ✅ |
| **Recharts** | `recharts` | Portfolio equity curves | ✅ |
| **D3.js** | `d3` | Custom indicator overlays | ✅ |

### 🔄 State & Data
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **Zustand** | `zustand` | Lightweight state management | ✅ |
| **React Query** | `@tanstack/react-query` | Server state + caching | ✅ |
| **Axios** | `axios` | HTTP requests | ✅ |
| **Socket.io Client** | `socket.io-client` | Real-time WebSocket | ✅ |

### 🛠️ Dev Tools
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **Vite** | `vite` | Lightning-fast build tool | ✅ |
| **TypeScript** | `typescript` | Type safety | ✅ |
| **ESLint** | `eslint` | Code linting | ✅ |
| **Prettier** | `prettier` | Code formatting | ✅ |

---

## 🐍 BACKEND PLUGINS

### 📡 Data Fetching (ALL FREE)
| Plugin | Package | Purpose | API Key? |
|--------|---------|---------|---------|
| **yfinance** | `yfinance` | Yahoo Finance stock data | ❌ None needed |
| **pandas-datareader** | `pandas-datareader` | Stooq, FRED data | ❌ None needed |
| **CCXT** | `ccxt` | Crypto exchange data | ❌ Public endpoints |
| **python-binance** | `python-binance` | Binance OHLCV (public) | ❌ Public endpoints |
| **requests** | `requests` | HTTP calls | ❌ |
| **websockets** | `websockets` | WebSocket connections | ❌ |

### 📊 Technical Analysis
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **pandas-ta** | `pandas-ta` | 130+ TA indicators | ✅ |
| **TA-Lib** | `TA-Lib` | Pattern recognition | ✅ (C lib) |
| **numpy** | `numpy` | Numerical computing | ✅ |
| **pandas** | `pandas` | Data manipulation | ✅ |
| **scipy** | `scipy` | Statistical analysis | ✅ |

### 🧠 Machine Learning
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **scikit-learn** | `scikit-learn` | ML utilities, preprocessing | ✅ |
| **XGBoost** | `xgboost` | Gradient boosting classifier | ✅ |
| **TensorFlow** | `tensorflow` | LSTM deep learning | ✅ |
| **Keras** | (built into TF) | Neural network API | ✅ |
| **Prophet** | `prophet` | Time series forecasting | ✅ |
| **joblib** | `joblib` | Save/load ML models | ✅ |
| **optuna** | `optuna` | Hyperparameter tuning | ✅ |

### 🌐 API Framework
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **FastAPI** | `fastapi` | REST API framework | ✅ |
| **Uvicorn** | `uvicorn` | ASGI server | ✅ |
| **Pydantic** | `pydantic` | Data validation | ✅ |
| **python-socketio** | `python-socketio` | WebSocket server | ✅ |
| **CORS Middleware** | (FastAPI built-in) | Cross-origin requests | ✅ |

### 💾 Storage
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **SQLite** | `sqlite3` (built-in) | Local database | ✅ |
| **SQLAlchemy** | `sqlalchemy` | ORM layer | ✅ |
| **aiosqlite** | `aiosqlite` | Async SQLite | ✅ |

### 📈 Backtesting
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **Backtesting.py** | `backtesting` | Strategy backtesting | ✅ |
| **Vectorbt** | `vectorbt` | Fast vectorized backtesting | ✅ |
| **pyfolio** | `pyfolio` | Portfolio analytics | ✅ |

### 🔧 Utilities
| Plugin | Package | Purpose | Free? |
|--------|---------|---------|-------|
| **python-dotenv** | `python-dotenv` | Environment variables | ✅ |
| **loguru** | `loguru` | Better logging | ✅ |
| **schedule** | `schedule` | Task scheduling | ✅ |
| **matplotlib** | `matplotlib` | Model training plots | ✅ |
| **plotly** | `plotly` | Interactive charts in notebooks | ✅ |

---

## 🐳 INFRASTRUCTURE PLUGINS (Docker — All Free)

```yaml
# Services used in docker-compose.yml
services:
  backend:     # FastAPI Python backend
  frontend:    # React Vite app (Nginx)
  redis:       # Optional: caching (free)
```

---

## 🧩 PLUGIN INSTALLATION COMMANDS

### Frontend Setup
```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install tailwindcss postcss autoprefixer
npm install framer-motion lucide-react
npm install lightweight-charts react-apexcharts apexcharts recharts
npm install zustand @tanstack/react-query axios
npm install socket.io-client
npm install @headlessui/react react-hot-toast
npx tailwindcss init -p
```

### Backend Setup
```bash
cd backend
python -m venv venv
pip install fastapi uvicorn[standard] pydantic
pip install yfinance pandas-datareader ccxt
pip install pandas numpy scipy pandas-ta
pip install scikit-learn xgboost tensorflow prophet
pip install backtesting vectorbt pyfolio
pip install sqlalchemy aiosqlite python-socketio
pip install python-dotenv loguru schedule
pip install matplotlib plotly joblib
```

---

## 🎨 UI DESIGN SYSTEM

### Color Palette (Dark Theme — Trading App)
```css
:root {
  /* Background layers */
  --bg-primary:    #0A0E1A;   /* Deep dark navy */
  --bg-secondary:  #0F1629;   /* Card background */
  --bg-tertiary:   #1A2035;   /* Hover/active */
  --bg-glass:      rgba(255,255,255,0.05); /* Glassmorphism */

  /* Accent colors */
  --accent-green:  #00D085;   /* BUY signal / profit */
  --accent-red:    #FF4757;   /* SELL signal / loss */
  --accent-yellow: #FFD700;   /* HOLD / neutral */
  --accent-blue:   #3D82F6;   /* Primary action */
  --accent-purple: #8B5CF6;   /* AI/ML indicators */

  /* Text */
  --text-primary:  #FFFFFF;
  --text-secondary:#94A3B8;
  --text-muted:    #4A5568;

  /* Border */
  --border:        rgba(255,255,255,0.08);
  --border-glow:   rgba(61,130,246,0.3);
}
```

### Typography
```
Headings:  'Inter' (Google Fonts — Free)
Monospace: 'JetBrains Mono' (price numbers)
Body:      'Inter'
```

### Design Patterns Used
- 🌙 **Dark glassmorphism** cards
- ✨ **Gradient accents** on key metrics
- 💫 **Framer Motion** enter/exit animations
- 📱 **Fully responsive** (mobile + desktop)
- 🔴🟢 **Color-coded** signals (red=sell, green=buy)
- ⚡ **Skeleton loaders** while data fetches
- 🎯 **Tooltips** explaining every indicator

---

## 📋 Plugin Dependency Tree

```
TradeMentor
├── Frontend (React)
│   ├── vite (build)
│   ├── tailwindcss (styles)
│   ├── framer-motion (animations)
│   ├── lightweight-charts (candlesticks) ← CORE
│   ├── zustand (state)
│   ├── react-query (data fetching)
│   └── socket.io-client (live data)
│
└── Backend (FastAPI)
    ├── yfinance ← PRIMARY DATA SOURCE
    ├── pandas-ta ← ALL INDICATORS
    ├── xgboost ← SIGNAL CLASSIFIER
    ├── tensorflow ← LSTM PREDICTOR
    ├── prophet ← TREND FORECASTER
    ├── backtesting.py ← BACKTEST ENGINE
    └── fastapi + uvicorn ← API SERVER
```
