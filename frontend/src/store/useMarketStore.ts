/**
 * useMarketStore.ts — Zustand store for market data
 */
import { create } from 'zustand'
import type { OHLCVBar, IndicatorData, AISignal } from '../services/api'

interface MarketState {
  symbol:       string
  period:       string
  interval:     string
  ohlcv:        OHLCVBar[]
  indicators:   IndicatorData | null
  signal:       AISignal | null
  loading:      boolean
  error:        string | null
  watchlist:    string[]

  setSymbol:     (s: string)           => void
  setPeriod:     (p: string)           => void
  setInterval:   (i: string)           => void
  setOHLCV:      (d: OHLCVBar[])       => void
  setIndicators: (d: IndicatorData)    => void
  setSignal:     (s: AISignal)         => void
  setLoading:    (b: boolean)          => void
  setError:      (e: string | null)    => void
  addToWatchlist: (s: string)          => void
  removeFromWatchlist: (s: string)     => void
}

export const useMarketStore = create<MarketState>((set) => ({
  symbol:     'AAPL',
  period:     '1Y',
  interval:   '1D',
  ohlcv:      [],
  indicators: null,
  signal:     null,
  loading:    false,
  error:      null,
  watchlist:  ['AAPL', 'BTC-USD', 'TSLA', 'ETH-USD', 'NVDA', 'SOL-USD'],

  setSymbol:    (symbol)     => set({ symbol }),
  setPeriod:    (period)     => set({ period }),
  setInterval:  (interval)   => set({ interval }),
  setOHLCV:     (ohlcv)      => set({ ohlcv }),
  setIndicators:(indicators) => set({ indicators }),
  setSignal:    (signal)     => set({ signal }),
  setLoading:   (loading)    => set({ loading }),
  setError:     (error)      => set({ error }),
  addToWatchlist: (s) => set(state => ({ watchlist: state.watchlist.includes(s) ? state.watchlist : [...state.watchlist, s] })),
  removeFromWatchlist: (s) => set(state => ({ watchlist: state.watchlist.filter(x => x !== s) })),
}))
