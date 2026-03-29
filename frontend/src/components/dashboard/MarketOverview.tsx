/**
 * MarketOverview.tsx — Top row summary bar: indices + crypto + sentiment
 */
import React from 'react'
import { motion } from 'framer-motion'
import { useLivePrice } from '../../hooks/useLivePrice'
import { fmtPrice, fmtPct } from '../../services/formatters'

const TICKERS = [
  { symbol: 'AAPL',    label: 'AAPL' },
  { symbol: 'TSLA',    label: 'TSLA' },
  { symbol: 'NVDA',    label: 'NVDA' },
  { symbol: 'MSFT',    label: 'MSFT' },
  { symbol: 'BTC-USD', label: 'BTC' },
  { symbol: 'ETH-USD', label: 'ETH' },
  { symbol: 'SOL-USD', label: 'SOL' },
]

function TickerItem({ symbol, label }: { symbol: string; label: string }) {
  const live = useLivePrice({ symbol, intervalMs: 1500 })
  const isUp = live.changePct >= 0
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '0 16px', borderRight: '1px solid rgba(255,255,255,0.05)', flexShrink: 0,
    }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9', fontFamily: 'var(--font-mono)' }}>{fmtPrice(live.price)}</span>
      <motion.span
        key={live.price}
        initial={{ opacity: 0.5, y: isUp ? 3 : -3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        style={{ fontSize: 10, fontWeight: 700, color: isUp ? 'var(--signal-buy)' : 'var(--signal-sell)', fontFamily: 'var(--font-mono)' }}
      >
        {isUp ? '▲' : '▼'} {fmtPct(live.changePct)}
      </motion.span>
    </div>
  )
}

export default function MarketOverview() {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 10, overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', overflowX: 'auto', padding: '10px 0' }}>
        {TICKERS.map((t, i) => (
          <motion.div key={t.symbol} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
            <TickerItem {...t} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
