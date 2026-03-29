# 🆓 Free Data Sources Guide — TradeMentor

> Complete guide to all free market data sources used in this project.
> Zero subscriptions. Zero API keys required for core features.

---

## 1. 📈 yfinance (Primary — Stocks)

**Library**: `yfinance`  
**Requires API Key**: ❌ NO  
**Data**: Stocks, ETFs, Indices, Forex, Crypto

```python
import yfinance as yf

# Historical OHLCV
df = yf.download("AAPL", period="1y", interval="1d")

# Available periods: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
# Available intervals: 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo

# Live price
ticker = yf.Ticker("AAPL")
info = ticker.info
current_price = info['currentPrice']

# Multiple symbols at once
data = yf.download(["AAPL", "TSLA", "GOOGL"], period="6mo")
```

**Supported Symbols**:
```
US Stocks:   AAPL, TSLA, MSFT, GOOGL, AMZN, NVDA, META
Indian:      RELIANCE.NS, TCS.NS, INFY.NS, ^NSEI, ^BSESN
Crypto:      BTC-USD, ETH-USD, BNB-USD, SOL-USD
Forex:       EURUSD=X, GBPUSD=X, USDINR=X
Indices:     ^GSPC (S&P500), ^DJI, ^IXIC (NASDAQ)
```

---

## 2. 🔶 Binance Public API (Crypto — No Key Needed)

**Library**: `python-binance` or direct REST  
**Requires API Key**: ❌ NO (public endpoints)  
**Data**: All crypto pairs on Binance

```python
# Direct REST (no library needed)
import requests

BASE = "https://api.binance.com/api/v3"

# Historical OHLCV (klines)
def get_crypto_ohlcv(symbol="BTCUSDT", interval="1d", limit=365):
    url = f"{BASE}/klines"
    params = {"symbol": symbol, "interval": interval, "limit": limit}
    data = requests.get(url, params=params).json()
    # Returns: [openTime, open, high, low, close, volume, ...]
    return data

# Current price
def get_live_price(symbol="BTCUSDT"):
    url = f"{BASE}/ticker/price?symbol={symbol}"
    return requests.get(url).json()["price"]

# WebSocket for live prices (free)
ws_url = "wss://stream.binance.com:9443/ws/btcusdt@kline_1m"
```

**Rate Limits** (Free):
- REST: 1200 requests/minute
- WebSocket: Unlimited streams

---

## 3. 📊 Alpha Vantage (Free Tier)

**Library**: `alpha_vantage`  
**Requires API Key**: ✅ YES — But **FREE key** available  
**Get Key**: https://www.alphavantage.co/support/#api-key (instant, free)  
**Limit**: 25 requests/day (free tier)

```python
from alpha_vantage.timeseries import TimeSeries

API_KEY = "your_free_key"  # Get from alphavantage.co
ts = TimeSeries(key=API_KEY, output_format='pandas')
data, meta = ts.get_daily(symbol='AAPL', outputsize='full')
```

> ℹ️ Used as backup only — yfinance covers most use cases

---

## 4. 🌍 Stooq (Global Stocks — No Key)

**Library**: `pandas-datareader`  
**Requires API Key**: ❌ NO

```python
import pandas_datareader as pdr
from datetime import datetime

# Global stock data
df = pdr.get_data_stooq('AAPL.US', start='2023-01-01', end='2024-01-01')
df = pdr.get_data_stooq('^SPX', start='2023-01-01')  # S&P 500
df = pdr.get_data_stooq('RELIANCE.NS')  # Indian stocks
```

---

## 5. 📉 FRED (Economic Indicators — Free)

**Library**: `pandas-datareader`  
**Requires API Key**: ✅ YES — FREE key from fred.stlouisfed.org

```python
# Economic context for trading
import pandas_datareader.data as web

# US Interest Rates
rates = web.DataReader('FEDFUNDS', 'fred', '2020-01-01')

# Inflation (CPI)
cpi = web.DataReader('CPIAUCSL', 'fred', '2020-01-01')

# VIX (Market Fear Index)  
vix = web.DataReader('VIXCLS', 'fred', '2020-01-01')
```

---

## 6. 🔄 Live WebSocket Feeds (Free)

### Binance WebSocket (Crypto)
```python
import websockets
import asyncio
import json

async def stream_price(symbol="btcusdt"):
    url = f"wss://stream.binance.com:9443/ws/{symbol}@ticker"
    async with websockets.connect(url) as ws:
        while True:
            data = json.loads(await ws.recv())
            price = data['c']  # current price
            yield price
```

### yfinance Polling (Stocks — every 60s)
```python
import yfinance as yf
import asyncio

async def poll_stock_price(symbol: str, interval: int = 60):
    while True:
        ticker = yf.Ticker(symbol)
        price = ticker.info.get('currentPrice', 0)
        yield price
        await asyncio.sleep(interval)
```

---

## 📋 Data Source Decision Matrix

| Need | Best Source | Backup |
|------|------------|--------|
| US Stock history | yfinance | Stooq |
| Indian Stock history | yfinance (.NS) | Stooq |
| Crypto history | yfinance (-USD) | Binance REST |
| Crypto live feed | Binance WebSocket | yfinance poll |
| Stock live price | yfinance poll | Alpha Vantage |
| Intraday (1m-1h) | yfinance | Binance |
| Economic data | FRED | Alpha Vantage |
| Fundamentals | yfinance .info | - |

---

## ⚙️ Data Configuration

```python
# config.py
DATA_CONFIG = {
    "default_symbols": {
        "stocks": ["AAPL", "TSLA", "MSFT", "GOOGL", "NVDA"],
        "indian": ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"],
        "crypto": ["BTC-USD", "ETH-USD", "BNB-USD"],
        "indices": ["^GSPC", "^NSEI", "^DJI"],
    },
    "default_period": "1y",
    "default_interval": "1d",
    "cache_dir": "./data/historical/",
    "cache_expiry_hours": 1,
    "live_refresh_seconds": 60,
}
```
