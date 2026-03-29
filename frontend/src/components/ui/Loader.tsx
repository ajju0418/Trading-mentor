/**
 * Loader.tsx — Skeleton & spinner loaders
 */
import React from 'react'
import { motion } from 'framer-motion'

/** Shimmer skeleton block */
export function Skeleton({ width = '100%', height = 16, radius = 6 }: { width?: number | string; height?: number; radius?: number }) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.6s ease-in-out infinite',
    }} />
  )
}

/** Spinning ring loader */
export function Spinner({ size = 24, color = 'var(--accent-blue)' }: { size?: number; color?: string }) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid rgba(255,255,255,0.08)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  )
}

/** Full panel skeleton for a card */
export function CardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 20 }}>
      <Skeleton width={120} height={12} />
      <Skeleton width="70%" height={28} />
      <Skeleton width="50%" height={10} />
    </div>
  )
}

/** Chart placeholder skeleton */
export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <Skeleton width={100} height={14} />
        <Skeleton width={60} height={14} />
      </div>
      <Skeleton width="100%" height={height} radius={8} />
    </motion.div>
  )
}

// Inject keyframes once
if (typeof document !== 'undefined' && !document.getElementById('tm-loader-styles')) {
  const style = document.createElement('style')
  style.id = 'tm-loader-styles'
  style.textContent = `
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    @keyframes spin { to{ transform: rotate(360deg) } }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
  `
  document.head.appendChild(style)
}
