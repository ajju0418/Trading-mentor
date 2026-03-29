/**
 * Portfolio.tsx — Open positions table with live P&L
 */
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { fmtPrice, fmtPnl } from '../../services/formatters'
import toast from 'react-hot-toast'

export default function Portfolio() {
  const { positions, closePosition } = usePortfolioStore()

  const handleClose = (id: string, exitPrice: number, symbol: string) => {
    const pos = positions.find(p => p.id === id)
    if (!pos) return
    const pnl = (exitPrice - pos.entry) * pos.qty * (pos.side === 'sell' ? -1 : 1)
    closePosition(id, exitPrice)
    const p = fmtPnl(pnl)
    toast.success(`Closed ${symbol} — ${p.text}`, { icon: pnl >= 0 ? '💚' : '🔴' })
  }

  if (positions.length === 0) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 12 }}>
        No open positions — place a trade to get started
      </div>
    )
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {['Symbol', 'Side', 'Qty', 'Entry', 'Current', 'P&L', ''].map(h => (
              <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 9, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {positions.map((pos, i) => {
              const pnl  = (pos.current - pos.entry) * pos.qty * (pos.side === 'sell' ? -1 : 1)
              const pnlF = fmtPnl(pnl)
              return (
                <motion.tr
                  key={pos.id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                >
                  <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#f1f5f9' }}>{pos.symbol}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 4,
                      background: pos.side === 'buy' ? 'var(--signal-buy-muted)' : 'var(--signal-sell-muted)',
                      color: pos.side === 'buy' ? 'var(--signal-buy)' : 'var(--signal-sell)',
                      textTransform: 'uppercase', letterSpacing: '0.08em',
                    }}>{pos.side}</span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{pos.qty}</td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{fmtPrice(pos.entry)}</td>
                  <td style={{ padding: '10px 12px', color: '#f1f5f9', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{fmtPrice(pos.current)}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: pnlF.color }}>{pnlF.text}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleClose(pos.id, pos.current, pos.symbol)}
                      style={{ background: 'rgba(255,61,87,0.12)', border: '1px solid rgba(255,61,87,0.2)', borderRadius: 6, padding: '4px 6px', cursor: 'pointer', color: '#ff3d57', display: 'flex', alignItems: 'center' }}>
                      <X size={12} />
                    </motion.button>
                  </td>
                </motion.tr>
              )
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  )
}
