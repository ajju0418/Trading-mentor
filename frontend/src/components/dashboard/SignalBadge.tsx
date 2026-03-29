/**
 * SignalBadge.tsx — Animated BUY/SELL/HOLD badge with confidence ring
 */
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface SignalBadgeProps {
  signal:     'BUY' | 'SELL' | 'HOLD'
  confidence: number
  size?:      'sm' | 'md' | 'lg'
}

export default function SignalBadge({ signal, confidence, size = 'md' }: SignalBadgeProps) {
  const color = signal === 'BUY' ? '#00e676' : signal === 'SELL' ? '#ff3d57' : '#ffd600'
  const bg    = signal === 'BUY' ? 'rgba(0,230,118,0.1)' : signal === 'SELL' ? 'rgba(255,61,87,0.1)' : 'rgba(255,214,0,0.1)'
  const Icon  = signal === 'BUY' ? TrendingUp : signal === 'SELL' ? TrendingDown : Minus

  const sz    = size === 'sm' ? 52 : size === 'lg' ? 80 : 64
  const r     = (sz / 2) - 5
  const circ  = 2 * Math.PI * r
  const dash  = (confidence / 100) * circ

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      style={{
        position: 'relative', width: sz, height: sz,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {/* SVG confidence ring */}
      <svg width={sz} height={sz} style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}>
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={3} />
        <motion.circle
          cx={sz/2} cy={sz/2} r={r}
          fill="none" stroke={color} strokeWidth={3}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circ}` }}
          animate={{ strokeDasharray: `${dash} ${circ - dash}` }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
        />
      </svg>

      {/* Inner circle */}
      <div style={{
        width: sz - 14, height: sz - 14, borderRadius: '50%',
        background: bg, border: `1px solid ${color}30`,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 1,
      }}>
        <Icon size={size === 'sm' ? 12 : size === 'lg' ? 20 : 15} color={color} />
        <span style={{
          fontSize: size === 'sm' ? 7 : size === 'lg' ? 11 : 9,
          fontWeight: 800, color, letterSpacing: '0.04em',
          fontFamily: 'var(--font-mono)',
        }}>{signal}</span>
      </div>
    </motion.div>
  )
}
