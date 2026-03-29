/**
 * usePortfolioStore.ts — Zustand store for paper trading portfolio
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Position {
  id:      string
  symbol:  string
  side:    'buy' | 'sell'
  qty:     number
  entry:   number
  current: number
  openedAt: string
}

export interface Trade {
  id:     string
  symbol: string
  side:   'buy' | 'sell'
  qty:    number
  entry:  number
  exit:   number
  pnl:    number
  date:   string
}

interface PortfolioState {
  capital:   number
  positions: Position[]
  trades:    Trade[]

  openPosition:  (p: Omit<Position, 'id' | 'openedAt'>) => void
  closePosition: (id: string, exitPrice: number)          => void
  updatePrice:   (symbol: string, price: number)          => void
  resetPortfolio: ()                                       => void
}

const DEFAULT_CAPITAL = 10_000

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      capital:   DEFAULT_CAPITAL,
      positions: [],
      trades:    [],

      openPosition: (p) => set(state => ({
        positions: [
          ...state.positions,
          { ...p, id: `pos-${Date.now()}`, openedAt: new Date().toISOString() },
        ],
      })),

      closePosition: (id, exitPrice) => {
        const { positions, trades } = get()
        const pos = positions.find(p => p.id === id)
        if (!pos) return
        const pnl = (exitPrice - pos.entry) * pos.qty * (pos.side === 'sell' ? -1 : 1)
        set({
          positions: positions.filter(p => p.id !== id),
          trades: [
            { id: `t-${Date.now()}`, symbol: pos.symbol, side: pos.side, qty: pos.qty, entry: pos.entry, exit: exitPrice, pnl, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) },
            ...trades,
          ],
        })
      },

      updatePrice: (symbol, price) => set(state => ({
        positions: state.positions.map(p => p.symbol === symbol ? { ...p, current: price } : p),
      })),

      resetPortfolio: () => set({ capital: DEFAULT_CAPITAL, positions: [], trades: [] }),
    }),
    { name: 'tm-portfolio' }
  )
)
