/**
 * SignalMarkers.tsx — BUY/SELL annotation markers panel
 */
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { AISignal } from '../../services/api'
import { fmtPrice, fmtPct } from '../../services/formatters'

interface SignalMarkersProps {
  signal: AISignal | null
}

export default function SignalMarkers({ signal }: SignalMarkersProps) {
  if (!signal) return null

  const isBuy  = signal.signal === 'BUY'
  const isSell = signal.signal === 'SELL'
  const color  = isBuy ? 'var(--signal-buy)' : isSell ? 'var(--signal-sell)' : 'var(--signal-hold)'
  const bg     = isBuy ? 'var(--signal-buy-muted)' : isSell ? 'var(--signal-sell-muted)' : 'var(--signal-hold-muted)'
  const Icon   = isBuy ? TrendingUp : isSell ? TrendingDown : Minus

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}
    >
      {/* Signal header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: bg, border: `1px solid ${color}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={18} color={color} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Signal</div>
            <div style={{ fontSize: 20, fontWeight: 900, color, fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em' }}>
              {signal.signal}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Confidence</div>
          <div style={{ fontSize: 22, fontWeight: 900, color, fontFamily: 'var(--font-mono)' }}>{signal.confidence}%</div>
        </div>
      </div>

      {/* Trade levels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
        {[
          { l: 'Entry',     v: fmtPrice(signal.entry),     c: 'var(--text-primary)' },
          { l: 'Target',    v: fmtPrice(signal.target),    c: 'var(--signal-buy)' },
          { l: 'Stop Loss', v: fmtPrice(signal.stop_loss), c: 'var(--signal-sell)' },
        ].map(({ l, v, c }) => (
          <div key={l} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>{l}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: c, fontFamily: 'var(--font-mono)' }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Model votes */}
      <div style={{ display: 'flex', gap: 8 }}>
        {([['LSTM', signal.lstm_vote], ['XGBoost', signal.xgb_vote], ['Prophet', signal.prophet_vote]] as [string, AISignal['signal']][]).map(([model, vote]) => (
          <div key={model} style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '7px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginBottom: 4, fontWeight: 600 }}>{model}</div>
            <div style={{
              fontSize: 11, fontWeight: 800,
              color: vote === 'BUY' ? 'var(--signal-buy)' : vote === 'SELL' ? 'var(--signal-sell)' : 'var(--signal-hold)',
            }}>{vote}</div>
          </div>
        ))}
      </div>

      {/* Reasons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {signal.reasons.slice(0, 3).map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: 'var(--text-secondary)' }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: color, flexShrink: 0 }} />
            {r}
          </div>
        ))}
      </div>
    </motion.div>
  )
}
