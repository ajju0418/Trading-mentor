/**
 * Backtest.tsx — Strategy backtesting page
 */
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useBacktest } from '../hooks/useBacktest'
import { Spinner } from '../components/ui/Loader'
import { Play, TrendingUp, TrendingDown, BarChart2, Percent, Award, AlertTriangle } from 'lucide-react'
import { fmtChartDate } from '../services/formatters'
import toast from 'react-hot-toast'

const PAGE = { initial:{opacity:0,y:14}, animate:{opacity:1,y:0}, exit:{opacity:0}, transition:{duration:0.35,ease:[0.16,1,0.3,1] as const} }
function Panel({children,style={},delay=0}:{children:React.ReactNode;style?:React.CSSProperties;delay?:number}){
  return(
    <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay,duration:0.4,ease:[0.16,1,0.3,1] as const}}
      style={{background:'rgba(255,255,255,0.03)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:16,boxShadow:'0 8px 32px rgba(0,0,0,0.4)',overflow:'hidden',position:'relative',...style}}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:1,background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.09),transparent)',pointerEvents:'none'}}/>
      {children}
    </motion.div>
  )
}

const SYMBOLS    = ['AAPL','TSLA','BTC-USD','ETH-USD','NVDA','MSFT','GOOGL']
const STRATEGIES = ['EMA Crossover','RSI Mean Reversion','MACD Momentum','Bollinger Breakout','Swing Trading','Scalping','Trend Following','Mean Reversion']

export default function Backtest() {
  const [symbol,   setSymbol]   = useState('AAPL')
  const [strategy, setStrategy] = useState('EMA Crossover')
  const [start,    setStart]    = useState('2024-01-01')
  const [end,      setEnd]      = useState('2025-01-01')
  const { result, loading, error, run } = useBacktest()

  const handleRun = async () => {
    await run({ symbol, strategy, start, end })
    if (!error) toast.success('Backtest complete!')
  }

  const selectStyle: React.CSSProperties = {
    padding:'8px 12px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)',
    borderRadius:8, color:'#f1f5f9', fontSize:13, fontFamily:'var(--font-sans)', cursor:'pointer', outline:'none',
  }

  return (
    <motion.div {...PAGE} style={{ padding:16, display:'flex', flexDirection:'column', gap:14 }}>

      {/* Config panel */}
      <Panel delay={0}>
        <div style={{ padding:'14px 16px' }}>
          <div style={{ fontSize:14, fontWeight:800, color:'#f1f5f9', marginBottom:14 }}>Backtest Configuration</div>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
            <div>
              <div style={{ fontSize:9, fontWeight:700, color:'var(--text-tertiary)', marginBottom:6, letterSpacing:'0.1em', textTransform:'uppercase' }}>Symbol</div>
              <select value={symbol} onChange={e=>setSymbol(e.target.value)} style={selectStyle}>
                {SYMBOLS.map(s=><option key={s} value={s} style={{background:'#0c1220'}}>{s}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:9, fontWeight:700, color:'var(--text-tertiary)', marginBottom:6, letterSpacing:'0.1em', textTransform:'uppercase' }}>Strategy</div>
              <select value={strategy} onChange={e=>setStrategy(e.target.value)} style={{ ...selectStyle, minWidth:180 }}>
                {STRATEGIES.map(s=><option key={s} value={s} style={{background:'#0c1220'}}>{s}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:9, fontWeight:700, color:'var(--text-tertiary)', marginBottom:6, letterSpacing:'0.1em', textTransform:'uppercase' }}>Start Date</div>
              <input type="date" value={start} onChange={e=>setStart(e.target.value)} style={{ ...selectStyle, colorScheme:'dark' }} />
            </div>
            <div>
              <div style={{ fontSize:9, fontWeight:700, color:'var(--text-tertiary)', marginBottom:6, letterSpacing:'0.1em', textTransform:'uppercase' }}>End Date</div>
              <input type="date" value={end} onChange={e=>setEnd(e.target.value)} style={{ ...selectStyle, colorScheme:'dark' }} />
            </div>
            <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}}
              onClick={handleRun} disabled={loading}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 20px', background:'linear-gradient(135deg,#3d82f6,#8b5cf6)', border:'none', borderRadius:8, color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer', opacity:loading?0.6:1 }}>
              {loading ? <Spinner size={14} color="#fff" /> : <Play size={14} />}
              {loading ? 'Running…' : 'Run Backtest'}
            </motion.button>
          </div>
        </div>
      </Panel>

      {/* Results */}
      {result && (
        <>
          {/* Metrics cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
            {[
              { l:'Total Return',   v:`${result.total_return.toFixed(1)}%`,   icon:<TrendingUp size={14}/>,  color: result.total_return>0?'var(--signal-buy)':'var(--signal-sell)' },
              { l:'Sharpe Ratio',   v:result.sharpe_ratio.toFixed(2),          icon:<Award size={14}/>,       color:'var(--accent-blue)' },
              { l:'Max Drawdown',   v:`${result.max_drawdown.toFixed(1)}%`,    icon:<TrendingDown size={14}/>,color:'var(--signal-sell)' },
              { l:'Win Rate',       v:`${result.win_rate.toFixed(1)}%`,        icon:<Percent size={14}/>,     color:'var(--signal-hold)' },
              { l:'Total Trades',   v:String(result.total_trades),             icon:<BarChart2 size={14}/>,   color:'var(--accent-purple)' },
              { l:'Profit Factor',  v:result.profit_factor.toFixed(2),         icon:<AlertTriangle size={14}/>,color:'var(--accent-cyan)' },
            ].map(({ l, v, icon, color }, i) => (
              <motion.div key={l} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'14px 14px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8, color:'var(--text-tertiary)' }}>{icon} <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase' }}>{l}</span></div>
                <div style={{ fontFamily:'var(--font-mono)', fontWeight:800, fontSize:18, color }}>{v}</div>
              </motion.div>
            ))}
          </div>

          {/* Equity curve */}
          <Panel delay={0.1}>
            <div style={{ padding:'14px 16px 10px' }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#f1f5f9', marginBottom:4 }}>Equity Curve — {strategy} on {symbol}</div>
              <div style={{ fontSize:10, color:'var(--text-tertiary)' }}>{start} → {end}</div>
            </div>
            <div style={{ height:280, padding:'0 12px 16px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.equity_curve} margin={{ top:4, right:4, left:0, bottom:0 }}>
                  <defs>
                    <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3d82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3d82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fill:'#64748b', fontSize:10 }} tickFormatter={fmtChartDate} interval={9} />
                  <YAxis tick={{ fill:'#64748b', fontSize:10 }} tickFormatter={v=>`$${v.toLocaleString()}`} width={70} />
                  <Tooltip
                    contentStyle={{ background:'#0c1220', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, fontSize:12 }}
                    formatter={(v:number)=>[`$${v.toLocaleString()}`, 'Equity']}
                  />
                  <Area type="monotone" dataKey="equity" stroke="#3d82f6" strokeWidth={2} fill="url(#equityGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </>
      )}

      {!result && !loading && (
        <div style={{ textAlign:'center', color:'var(--text-tertiary)', fontSize:13, padding:40 }}>
          Configure a backtest above and click <strong style={{color:'var(--accent-blue)'}}>Run Backtest</strong>
        </div>
      )}
    </motion.div>
  )
}
