/**
 * IndicatorExplainer.tsx — Modal/drawer that explains a technical indicator
 */
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Info } from 'lucide-react'

export interface IndicatorInfo {
  name:        string
  formula:     string
  description: string
  interpretation: string[]
  values: { label: string; meaning: string; color: string }[]
}

const INDICATORS: Record<string, IndicatorInfo> = {
  RSI: {
    name: 'Relative Strength Index (RSI)',
    formula: 'RSI = 100 − [100 / (1 + RS)]  where RS = Avg Gain / Avg Loss over 14 periods',
    description: 'RSI measures the speed and change of price movements on a scale of 0–100. It identifies overbought and oversold conditions.',
    interpretation: [
      'RSI above 70 → Overbought — price may reverse down',
      'RSI below 30 → Oversold — price may bounce up',
      'RSI crossing 50 → Momentum shift signal',
      'Divergence between RSI and price → powerful reversal signal',
    ],
    values: [
      { label: '70–100', meaning: 'Overbought — consider selling', color: '#ff3d57' },
      { label: '30–70',  meaning: 'Neutral — no clear signal',    color: '#ffd600' },
      { label: '0–30',   meaning: 'Oversold — consider buying',   color: '#00e676' },
    ],
  },
  MACD: {
    name: 'Moving Average Convergence Divergence',
    formula: 'MACD = EMA(12) − EMA(26)  |  Signal = EMA(9) of MACD  |  Histogram = MACD − Signal',
    description: 'MACD is a trend-following momentum indicator showing the relationship between two exponential moving averages.',
    interpretation: [
      'MACD crosses above Signal → Bullish crossover — BUY signal',
      'MACD crosses below Signal → Bearish crossover — SELL signal',
      'Histogram growing positive → Strengthening bullish momentum',
      'MACD divergence from price → Possible trend reversal',
    ],
    values: [
      { label: 'MACD > Signal', meaning: 'Bullish momentum',  color: '#00e676' },
      { label: 'MACD < Signal', meaning: 'Bearish momentum',  color: '#ff3d57' },
      { label: 'Hist crossing 0', meaning: 'Momentum shift', color: '#ffd600' },
    ],
  },
  'Bollinger Bands': {
    name: 'Bollinger Bands (BB)',
    formula: 'Middle = SMA(20)  |  Upper = SMA(20) + 2σ  |  Lower = SMA(20) − 2σ',
    description: 'Bollinger Bands consist of a middle band (SMA) and two outer bands that widen during volatility and narrow during consolidation.',
    interpretation: [
      'Price touching upper band → Overbought, potential reversal',
      'Price touching lower band → Oversold, potential bounce',
      'Bands squeezing → Low volatility, breakout approaching',
      'Bands expanding → High volatility, strong trend in motion',
    ],
    values: [
      { label: 'Upper Band',  meaning: 'Resistance / overbought zone', color: '#ff3d57' },
      { label: 'Middle Band', meaning: 'Support/resistance, SMA(20)',  color: '#3d82f6' },
      { label: 'Lower Band',  meaning: 'Support / oversold zone',      color: '#00e676' },
    ],
  },
}

interface IndicatorExplainerProps {
  indicator: string | null
  onClose:   () => void
}

export default function IndicatorExplainer({ indicator, onClose }: IndicatorExplainerProps) {
  const info = indicator ? INDICATORS[indicator] : null

  return (
    <AnimatePresence>
      {info && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, backdropFilter: 'blur(4px)' }} />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }}
            style={{
              position: 'fixed', right: 0, top: 0, bottom: 0, width: 380, zIndex: 101,
              background: '#0c1220', borderLeft: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '-20px 0 60px rgba(0,0,0,0.5)', overflowY: 'auto', padding: 24,
              display: 'flex', flexDirection: 'column', gap: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Info size={16} color="var(--accent-blue)" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>Indicator Guide</span>
              </div>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={onClose}
                style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 6, padding: 6, cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
                <X size={14} />
              </motion.button>
            </div>

            <div>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>{info.name}</h2>
              <p  style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{info.description}</p>
            </div>

            <div style={{ background: 'rgba(61,130,246,0.06)', border: '1px solid rgba(61,130,246,0.15)', borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent-blue)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Formula</div>
              <code style={{ fontSize: 11, color: '#f1f5f9', fontFamily: 'var(--font-mono)', lineHeight: 1.7, display: 'block' }}>{info.formula}</code>
            </div>

            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>How to Read</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {info.interpretation.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--accent-blue)', flexShrink: 0 }}>→</span>
                    {s}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Signal Zones</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {info.values.map((v, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 12px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 11, color: v.color, minWidth: 80 }}>{v.label}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{v.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
