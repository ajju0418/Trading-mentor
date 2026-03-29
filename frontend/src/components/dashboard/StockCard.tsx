/**
 * StockCard.tsx — Compact watchlist / ticker card with mini sparkline
 */
import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useLivePrice } from '../../hooks/useLivePrice'
import { fmtPrice, fmtPct } from '../../services/formatters'
import SignalBadge from './SignalBadge'

interface StockCardProps {
  symbol:  string
  signal?: 'BUY' | 'SELL' | 'HOLD'
  confidence?: number
  delay?:  number
}

export default function StockCard({ symbol, signal = 'HOLD', confidence = 70, delay = 0 }: StockCardProps) {
  const live = useLivePrice({ symbol, intervalMs: 1000 })
  const nav  = useNavigate()
  const isUp = live.changePct >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4, ease: [0.16,1,0.3,1] }}
      whileHover={{ y: -2, boxShadow: '0 12px 40px rgba(0,0,0,0.5)' }}
      onClick={() => nav(`/analyze?symbol=${symbol}`)}
      style={{
        background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14,
        padding: '14px 16px', cursor: 'pointer',
        transition: 'border-color 0.2s',
        display: 'flex', flexDirection: 'column', gap: 8,
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(61,130,246,0.3)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#f1f5f9', fontFamily: 'var(--font-mono)', letterSpacing: '-0.01em' }}>{symbol}</div>
          <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginTop: 1, fontWeight: 500 }}>
            {live.isConnected ? '● LIVE' : '○ SIM'}
          </div>
        </div>
        <SignalBadge signal={signal} confidence={confidence} size="sm" />
      </div>

      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 18, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
          {fmtPrice(live.price)}
        </div>
        <div style={{ fontSize: 11, fontWeight: 700, color: isUp ? 'var(--signal-buy)' : 'var(--signal-sell)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
          {isUp ? '▲' : '▼'} {fmtPct(live.changePct)}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <span style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>H: {fmtPrice(live.high)}</span>
        <span style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>L: {fmtPrice(live.low)}</span>
        <span style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>O: {fmtPrice(live.open)}</span>
      </div>
    </motion.div>
  )
}
