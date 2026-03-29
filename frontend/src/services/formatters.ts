/**
 * formatters.ts — Utility formatters for prices, dates, percentages
 */

/** Format a number as USD currency */
export const fmtPrice = (n: number, decimals = 2): string => {
  if (n >= 1000) return `$${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
  return `$${n.toFixed(decimals)}`
}

/** Format a percentage with sign */
export const fmtPct = (n: number, decimals = 2): string => {
  const s = n.toFixed(decimals)
  return n >= 0 ? `+${s}%` : `${s}%`
}

/** Format large numbers (volume, market cap) */
export const fmtCompact = (n: number): string => {
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9)  return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6)  return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3)  return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

/** Format a Unix timestamp as readable date */
export const fmtDate = (unix: number): string => {
  return new Date(unix * 1000).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

/** Format a date string for charts */
export const fmtChartDate = (iso: string): string => {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Clamp a value between min and max */
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))

/** Color for a signal type */
export const signalColor = (sig: 'BUY' | 'SELL' | 'HOLD'): string => {
  if (sig === 'BUY')  return 'var(--signal-buy)'
  if (sig === 'SELL') return 'var(--signal-sell)'
  return 'var(--signal-hold)'
}

/** Background for a signal type */
export const signalBg = (sig: 'BUY' | 'SELL' | 'HOLD'): string => {
  if (sig === 'BUY')  return 'var(--signal-buy-muted)'
  if (sig === 'SELL') return 'var(--signal-sell-muted)'
  return 'var(--signal-hold-muted)'
}

/** Format P&L with sign and color hint */
export const fmtPnl = (pnl: number) => ({
  text:  `${pnl >= 0 ? '+' : ''}$${Math.abs(pnl).toFixed(2)}`,
  color: pnl >= 0 ? 'var(--signal-buy)' : 'var(--signal-sell)',
})
