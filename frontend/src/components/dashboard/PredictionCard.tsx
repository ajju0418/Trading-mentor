/**
 * PredictionCard.tsx — LSTM 5-day forecast + model breakdown card
 */
import React from 'react'
import { motion } from 'framer-motion'
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'
import type { AISignal } from '../../services/api'
import { fmtPrice, fmtPct } from '../../services/formatters'
import { Cpu, TrendingUp, TrendingDown } from 'lucide-react'

interface PredictionCardProps {
  signal:  AISignal | null
  loading?: boolean
}

export default function PredictionCard({ signal, loading = false }: PredictionCardProps) {
  if (loading || !signal) {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[80, 120, 60, 180].map((w, i) => (
          <div key={i} style={{ height: 12, width: `${w}%`.replace('%%','%'), background: 'rgba(255,255,255,0.06)', borderRadius: 4 }} />
        ))}
      </div>
    )
  }

  const forecastData = signal.forecast.map((v, i) => ({ day: `D+${i + 1}`, price: v }))
  const lastForecast = signal.forecast[signal.forecast.length - 1] ?? signal.entry
  const forecastReturn = ((lastForecast - signal.entry) / signal.entry) * 100
  const isUp = forecastReturn >= 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <div style={{ padding: '14px 16px 0', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--accent-purple-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Cpu size={14} color="var(--accent-purple)" />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9' }}>5-Day AI Forecast</div>
          <div style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>LSTM · XGBoost · Prophet ensemble</div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 14, color: isUp ? 'var(--signal-buy)' : 'var(--signal-sell)' }}>
            {isUp ? '+' : ''}{forecastReturn.toFixed(1)}%
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>{fmtPrice(lastForecast)}</div>
        </div>
      </div>

      {/* Forecast mini-chart */}
      <div style={{ height: 80, padding: '0 4px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={forecastData} margin={{ top: 2, right: 4, left: 4, bottom: 2 }}>
            <defs>
              <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"   stopColor={isUp ? '#00e676' : '#ff3d57'} stopOpacity={0.25} />
                <stop offset="95%"  stopColor={isUp ? '#00e676' : '#ff3d57'} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="price" stroke={isUp ? '#00e676' : '#ff3d57'} strokeWidth={2} fill="url(#forecastGrad)" dot={false} />
            <Tooltip
              contentStyle={{ background: '#0c1220', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, fontSize: 11 }}
              labelStyle={{ color: 'var(--text-tertiary)' }}
              formatter={(v: number) => [fmtPrice(v), 'Price']}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Model votes */}
      <div style={{ padding: '10px 16px 14px', display: 'flex', gap: 8 }}>
        {([['LSTM', signal.lstm_vote], ['XGBoost', signal.xgb_vote], ['Prophet', signal.prophet_vote]] as [string, AISignal['signal']][]).map(([m, v]) => (
          <div key={m} style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '7px 6px', textAlign: 'center' }}>
            <div style={{ fontSize: 8, color: 'var(--text-tertiary)', marginBottom: 3, fontWeight: 600 }}>{m}</div>
            <div style={{ fontSize: 10, fontWeight: 800, color: v === 'BUY' ? '#00e676' : v === 'SELL' ? '#ff3d57' : '#ffd600' }}>{v}</div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
