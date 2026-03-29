/**
 * TradeHistory.tsx — Closed trades log table
 */
import React from 'react'
import { motion } from 'framer-motion'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { fmtPrice, fmtPnl } from '../../services/formatters'

export default function TradeHistory() {
  const { trades } = usePortfolioStore()

  if (trades.length === 0) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 12 }}>
        No closed trades yet
      </div>
    )
  }

  const winCount = trades.filter(t => t.pnl > 0).length
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0)

  return (
    <div>
      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 16, padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        {[
          { l: 'Total Trades', v: String(trades.length),                         c: 'var(--text-secondary)' },
          { l: 'Win Rate',     v: `${Math.round((winCount / trades.length) * 100)}%`, c: 'var(--signal-hold)' },
          { l: 'Total P&L',    v: fmtPnl(totalPnl).text,                         c: fmtPnl(totalPnl).color },
        ].map(({ l, v, c }) => (
          <div key={l}>
            <div style={{ fontSize: 9, color: 'var(--text-tertiary)', marginBottom: 2, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{l}</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: c, fontFamily: 'var(--font-mono)' }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', maxHeight: 280, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, background: 'rgba(7,11,24,0.95)' }}>
              {['Date', 'Symbol', 'Side', 'Qty', 'Entry', 'Exit', 'P&L'].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 9, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trades.map((t, i) => {
              const p = fmtPnl(t.pnl)
              return (
                <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '8px 12px', color: 'var(--text-tertiary)', fontSize: 11 }}>{t.date}</td>
                  <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#f1f5f9' }}>{t.symbol}</td>
                  <td style={{ padding: '8px 12px' }}>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '2px 6px', borderRadius: 4,
                      background: t.side === 'buy' ? 'var(--signal-buy-muted)' : 'var(--signal-sell-muted)',
                      color: t.side === 'buy' ? 'var(--signal-buy)' : 'var(--signal-sell)',
                      textTransform: 'uppercase',
                    }}>{t.side}</span>
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{t.qty}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{fmtPrice(t.entry)}</td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{fmtPrice(t.exit)}</td>
                  <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: p.color }}>{p.text}</td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
