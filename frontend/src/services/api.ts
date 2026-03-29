/**
 * api.ts — Axios API service layer
 * All backend REST calls go through here.
 * Falls back to mock data if backend is offline.
 */
import axios from 'axios'

export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach auth token if present ──────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('tm_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response interceptor — normalise errors ─────────────────
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.detail ?? err.message ?? 'Unknown error'
    return Promise.reject(new Error(msg))
  }
)

// ── Types ────────────────────────────────────────────────────
export interface OHLCVBar {
  time:   number   // Unix seconds
  open:   number
  high:   number
  low:    number
  close:  number
  volume: number
}

export interface IndicatorData {
  rsi?:    number
  macd?:   number
  signal?: number
  hist?:   number
  ema20?:  number
  ema50?:  number
  bb_upper?: number
  bb_mid?:   number
  bb_lower?: number
  atr?:    number
  adx?:    number
  obv?:    number
  vwap?:   number
}

export interface AISignal {
  symbol:     string
  signal:     'BUY' | 'SELL' | 'HOLD'
  confidence: number
  entry:      number
  target:     number
  stop_loss:  number
  reasons:    string[]
  lstm_vote:  'BUY' | 'SELL' | 'HOLD'
  xgb_vote:   'BUY' | 'SELL' | 'HOLD'
  prophet_vote: 'BUY' | 'SELL' | 'HOLD'
  forecast:   number[]
}

export interface BacktestResult {
  total_return:   number
  sharpe_ratio:   number
  max_drawdown:   number
  win_rate:       number
  total_trades:   number
  profit_factor:  number
  equity_curve:   { date: string; equity: number }[]
  trades:         { date: string; side: string; price: number; pnl: number }[]
}

// ── Market API ───────────────────────────────────────────────
export const marketApi = {
  getOHLCV: (symbol: string, period = '1Y', interval = '1D') =>
    api.get<OHLCVBar[]>(`/api/market/ohlcv/${symbol}`, { params: { period, interval } })
       .then(r => r.data)
       .catch(() => generateMockOHLCV(symbol, 250)),

  getIndicators: (symbol: string) =>
    api.get<IndicatorData>(`/api/market/indicators/${symbol}`)
       .then(r => r.data)
       .catch(() => generateMockIndicators()),

  getSignal: (symbol: string) =>
    api.get<AISignal>(`/api/signal/${symbol}`)
       .then(r => r.data)
       .catch(() => generateMockSignal(symbol)),

  getPrediction: (symbol: string) =>
    api.get<AISignal>(`/api/predict/${symbol}`)
       .then(r => r.data)
       .catch(() => generateMockSignal(symbol)),

  runBacktest: (payload: { symbol: string; strategy: string; start: string; end: string }) =>
    api.post<BacktestResult>('/api/backtest', payload)
       .then(r => r.data)
       .catch(() => generateMockBacktest()),
}

// ── Mock generators (offline fallback) ──────────────────────
const SEED: Record<string, number> = {
  'AAPL': 185.5, 'TSLA': 248.1, 'MSFT': 415.2, 'GOOGL': 175.8,
  'NVDA': 875.4, 'BTC-USD': 67250, 'ETH-USD': 3480, 'SOL-USD': 172,
}

export function generateMockOHLCV(symbol: string, bars = 250): OHLCVBar[] {
  const start = Date.now() / 1000 - bars * 86400
  let price = SEED[symbol] ?? 100 + Math.random() * 300
  return Array.from({ length: bars }, (_, i) => {
    const open  = price
    const high  = open * (1 + Math.random() * 0.02)
    const low   = open * (1 - Math.random() * 0.02)
    const close = low + Math.random() * (high - low)
    price = close
    return { time: Math.floor(start + i * 86400), open, high, low, close, volume: Math.floor(Math.random() * 5e7 + 1e7) }
  })
}

export function generateMockIndicators(): IndicatorData {
  return {
    rsi: 40 + Math.random() * 30,
    macd: (Math.random() - 0.5) * 4,
    signal: (Math.random() - 0.5) * 3,
    hist: (Math.random() - 0.5) * 2,
    ema20: 182 + Math.random() * 10,
    ema50: 178 + Math.random() * 10,
    bb_upper: 195, bb_mid: 185, bb_lower: 175,
    atr: 2 + Math.random() * 2,
    adx: 20 + Math.random() * 20,
    obv: 1.5e9 + Math.random() * 1e8,
    vwap: 183 + Math.random() * 5,
  }
}

export function generateMockSignal(symbol: string): AISignal {
  const signals: AISignal['signal'][] = ['BUY', 'SELL', 'HOLD']
  const sig = signals[Math.floor(Math.random() * 3)]
  const price = SEED[symbol] ?? 185
  return {
    symbol,
    signal: sig,
    confidence: 65 + Math.floor(Math.random() * 25),
    entry: price,
    target: sig === 'BUY' ? price * 1.05 : price * 0.95,
    stop_loss: sig === 'BUY' ? price * 0.97 : price * 1.03,
    reasons: [
      'RSI entering oversold territory',
      'MACD bullish crossover detected',
      'Price above VWAP — institutional bias',
      'Volume spike confirms momentum',
    ],
    lstm_vote: sig,
    xgb_vote: signals[Math.floor(Math.random() * 3)],
    prophet_vote: signals[Math.floor(Math.random() * 3)],
    forecast: Array.from({ length: 5 }, (_, i) => price * (1 + (i + 1) * 0.006 * (sig === 'SELL' ? -1 : 1))),
  }
}

export function generateMockBacktest(): BacktestResult {
  let equity = 10000
  const equity_curve = Array.from({ length: 60 }, (_, i) => {
    equity *= 1 + (Math.random() - 0.47) * 0.015
    return { date: new Date(Date.now() - (60 - i) * 86400000).toISOString().slice(0, 10), equity: Math.round(equity) }
  })
  return {
    total_return: ((equity - 10000) / 10000) * 100,
    sharpe_ratio: 1.2 + Math.random() * 0.8,
    max_drawdown: -(5 + Math.random() * 10),
    win_rate: 55 + Math.random() * 15,
    total_trades: 30 + Math.floor(Math.random() * 20),
    profit_factor: 1.5 + Math.random() * 0.8,
    equity_curve,
    trades: [],
  }
}
