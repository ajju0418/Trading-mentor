/**
 * PatternGuide.tsx — Chart pattern reference cards
 */
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react'

interface Pattern {
  name:     string
  type:     'Bullish' | 'Bearish' | 'Neutral'
  emoji:    string
  signal:   string
  setup:    string
  target:   string
  reliability: number
}

const PATTERNS: Pattern[] = [
  { name: 'Head & Shoulders',    type: 'Bearish',  emoji: '📉', signal: 'Reversal — price likely to fall',  setup: 'Three peaks, middle highest',       target: 'Distance from head to neckline',   reliability: 83 },
  { name: 'Cup & Handle',        type: 'Bullish',  emoji: '☕', signal: 'Continuation — expect breakout',  setup: 'U-shaped base + small pullback',    target: 'Cup depth projected upward',       reliability: 78 },
  { name: 'Double Bottom',       type: 'Bullish',  emoji: '📈', signal: 'Reversal — strong buy signal',    setup: 'Two equal lows at support',         target: 'Height of the pattern',            reliability: 76 },
  { name: 'Double Top',          type: 'Bearish',  emoji: '📉', signal: 'Reversal — sell signal',          setup: 'Two equal highs at resistance',     target: 'Height of the pattern down',       reliability: 75 },
  { name: 'Bull Flag',           type: 'Bullish',  emoji: '🚩', signal: 'Continuation — buy breakout',    setup: 'Strong pole + tight consolidation', target: 'Pole length added to breakout',    reliability: 72 },
  { name: 'Ascending Triangle',  type: 'Bullish',  emoji: '△',  signal: 'Breakout above flat resistance', setup: 'Flat top + rising lows',            target: 'Triangle height added to breakout', reliability: 70 },
  { name: 'Bearish Engulfing',   type: 'Bearish',  emoji: '🕯️', signal: 'Short-term sell signal',         setup: 'Large bearish candle engulfs prior', target: '1–3 candle reversal',             reliability: 65 },
  { name: 'Doji',                type: 'Neutral',  emoji: '➕', signal: 'Indecision — wait for confirm',  setup: 'Open ≈ close, tiny body',           target: 'Confirm with next candle',         reliability: 55 },
]

const TYPE_COLOR = { Bullish: '#00e676', Bearish: '#ff3d57', Neutral: '#ffd600' }
const TYPE_BG    = { Bullish: 'rgba(0,230,118,0.1)', Bearish: 'rgba(255,61,87,0.1)', Neutral: 'rgba(255,214,0,0.1)' }

export default function PatternGuide() {
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {PATTERNS.map((p, i) => {
        const isOpen = expanded === p.name
        const Icon   = p.type === 'Bullish' ? TrendingUp : p.type === 'Bearish' ? TrendingDown : Minus
        return (
          <motion.div key={p.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <div
              onClick={() => setExpanded(isOpen ? null : p.name)}
              style={{
                background: 'rgba(255,255,255,0.03)', border: `1px solid ${isOpen ? TYPE_COLOR[p.type] + '30' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: isOpen ? '12px 12px 0 0' : 12, padding: '12px 14px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.2s',
              }}
            >
              <span style={{ fontSize: 18 }}>{p.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9' }}>{p.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>{p.signal}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: TYPE_BG[p.type], color: TYPE_COLOR[p.type], textTransform: 'uppercase' }}>{p.type}</span>
                <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, color: TYPE_COLOR[p.type] }}>{p.reliability}%</div>
                {isOpen ? <ChevronUp size={12} color="var(--text-tertiary)" /> : <ChevronDown size={12} color="var(--text-tertiary)" />}
              </div>
            </div>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: 'hidden', background: 'rgba(255,255,255,0.02)', border: `1px solid ${TYPE_COLOR[p.type]}20`, borderTop: 'none', borderRadius: '0 0 12px 12px' }}
                >
                  <div style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {[['📐 Setup', p.setup], ['🎯 Target', p.target]].map(([l, v]) => (
                      <div key={l as string}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 4, letterSpacing: '0.08em' }}>{l as string}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{v as string}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}
