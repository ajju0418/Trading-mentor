/**
 * Badge.tsx — Signal / status badge component
 */
import React from 'react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'

interface BadgeProps {
  label:   string
  variant?: 'buy' | 'sell' | 'hold' | 'info' | 'warning' | 'default'
  size?:   'sm' | 'md' | 'lg'
  pulse?:  boolean
  className?: string
}

const VARIANT_STYLES: Record<NonNullable<BadgeProps['variant']>, React.CSSProperties> = {
  buy:     { background: 'var(--signal-buy-muted)',  color: 'var(--signal-buy)',  border: '1px solid var(--signal-buy-border)' },
  sell:    { background: 'var(--signal-sell-muted)', color: 'var(--signal-sell)', border: '1px solid var(--signal-sell-border)' },
  hold:    { background: 'var(--signal-hold-muted)', color: 'var(--signal-hold)', border: '1px solid var(--signal-hold-border)' },
  info:    { background: 'var(--accent-blue-muted)',   color: 'var(--accent-blue)',   border: '1px solid var(--accent-blue-border)' },
  warning: { background: 'var(--accent-amber-muted)',  color: 'var(--accent-amber)',  border: '1px solid rgba(245,158,11,0.3)' },
  default: { background: 'rgba(255,255,255,0.06)',      color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' },
}

const SIZE_STYLES: Record<NonNullable<BadgeProps['size']>, React.CSSProperties> = {
  sm: { fontSize: 9,  padding: '2px 7px',  borderRadius: 4, fontWeight: 700, letterSpacing: '0.08em' },
  md: { fontSize: 11, padding: '3px 10px', borderRadius: 6, fontWeight: 700, letterSpacing: '0.08em' },
  lg: { fontSize: 13, padding: '5px 14px', borderRadius: 8, fontWeight: 800, letterSpacing: '0.06em' },
}

export default function Badge({ label, variant = 'default', size = 'md', pulse = false }: BadgeProps) {
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1,   opacity: 1 }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        textTransform: 'uppercase', whiteSpace: 'nowrap',
        ...VARIANT_STYLES[variant],
        ...SIZE_STYLES[size],
      }}
    >
      {pulse && (
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: VARIANT_STYLES[variant].color as string,
          boxShadow: `0 0 6px ${VARIANT_STYLES[variant].color}`,
          animation: 'pulse 1.4s ease-in-out infinite',
          flexShrink: 0,
        }} />
      )}
      {label}
    </motion.span>
  )
}
