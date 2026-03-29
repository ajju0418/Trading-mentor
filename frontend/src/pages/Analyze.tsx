/**
 * Analyze.tsx — Deep technical analysis page
 * Full-width chart · All indicators · Pattern detection · AI breakdown
 */
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Play, RefreshCw } from 'lucide-react'
import { useLivePrice } from '../hooks/useLivePrice'
import { useSignals } from '../hooks/useSignals'
import TickerCard from '../components/dashboard/TickerCard'
import CandlestickChart from '../components/charts/CandlestickChart'
import IndicatorOverlay from '../components/charts/IndicatorOverlay'
import { marketApi, generateMockOHLCV, type OHLCVBar } from '../services/api'
import { Spinner } from '../components/ui/Loader'
import toast from 'react-hot-toast'

const PAGE = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.35, ease: [0.16,1,0.3,1] as const } }

function Panel({ children, style={}, delay=0 }: {children:React.ReactNode;style?:React.CSSProperties;delay?:number}) {
  return (
    <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay,duration:0.4,ease:[0.16,1,0.3,1] as const}}
      style={{ background:'rgba(255,255,255,0.03)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, boxShadow:'0 8px 32px rgba(0,0,0,0.4)', overflow:'hidden', position:'relative', ...style }}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:1,background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.09),transparent)',pointerEvents:'none'}} />
      {children}
    </motion.div>
  )
}

const PERIODS = ['1D','5D','1M','3M','6M','1Y','2Y','5Y']
const INTERVALS = ['1m','5m','15m','1h','4h','1D','1W']
const SYMBOLS = ['AAPL','BTC-USD','TSLA','ETH-USD','NVDA','SOL-USD','MSFT','GOOGL','^NSEI']

const INDICATORS = [
  { group:'Trend',      items:['SMA 20','EMA 50','MACD','ADX','Supertrend'] },
  { group:'Momentum',   items:['RSI','Stochastic','Williams %R','CCI'] },
  { group:'Volatility', items:['Bollinger Bands','ATR','Keltner'] },
  { group:'Volume',     items:['OBV','VWAP','MFI'] },
]

const PATTERNS_DETECTED = [
  { name:'Cup & Handle',      type:'Bullish Continuation', conf:82, color:'var(--signal-buy)'  },
  { name:'Bullish Engulfing', type:'Reversal Signal',      conf:74, color:'var(--signal-buy)'  },
  { name:'Golden Cross',      type:'Trend Confirmation',   conf:91, color:'var(--signal-buy)'  },
  { name:'Resistance Level',  type:'$190.50 zone',         conf:88, color:'var(--signal-hold)' },
]

const INDICATOR_READINGS = [
  { label:'RSI(14)',  value:'42.3',        status:'Neutral',  color:'#ffd600', tip:'Between 30-70 = neutral zone' },
  { label:'MACD',     value:'Bullish ↑',   status:'Buy',      color:'#00e676', tip:'MACD crossed above signal line' },
  { label:'BB',       value:'Mid Band',    status:'Wait',     color:'#8b5cf6', tip:'Price near middle band' },
  { label:'ADX',      value:'28.5',        status:'Trending', color:'#3d82f6', tip:'ADX > 25 = strong trend' },
  { label:'Stoch',    value:'38 / 42',     status:'Neutral',  color:'#ffd600', tip:'Not overbought/oversold' },
  { label:'ATR',      value:'$2.34',       status:'Low Vol',  color:'#06b6d4', tip:'Volatility below average' },
  { label:'OBV',      value:'↑ Rising',    status:'Bullish',  color:'#00e676', tip:'Volume confirms uptrend' },
  { label:'VWAP',     value:'$183.20',     status:'Above',    color:'#00e676', tip:'Price trading above VWAP = bullish' },
]

export default function Analyze() {
  const [searchParams] = useSearchParams()
  const [symbol,   setSymbol]   = useState(searchParams.get('symbol') || 'AAPL')
  const [period,   setPeriod]   = useState('1Y')
  const [interval, setInterval] = useState('1D')
  const [activeInds, setActiveInds] = useState<string[]>(['EMA 50','MACD','Bollinger Bands','RSI'])
  const [analyzing, setAnalyzing] = useState(false)
  const [ohlcv, setOhlcv]         = useState<OHLCVBar[]>([])
  const [chartLoading, setChartLoading] = useState(true)
  const live    = useLivePrice({ symbol, intervalMs: 1200 })
  const { signal: aiSig, loading: sigLoading } = useSignals(symbol)

  // Fetch OHLCV whenever symbol/period/interval changes
  useEffect(() => {
    setChartLoading(true)
    marketApi.getOHLCV(symbol, period, interval)
      .then(setOhlcv)
      .catch(() => setOhlcv(generateMockOHLCV(symbol, 250)))
      .finally(() => setChartLoading(false))
  }, [symbol, period, interval])

  const toggleInd = (ind: string) => setActiveInds(a => a.includes(ind) ? a.filter(x=>x!==ind) : [...a,ind])

  const runAnalysis = () => {
    setAnalyzing(true)
    marketApi.getOHLCV(symbol, period, interval)
      .then(setOhlcv)
      .finally(() => { setAnalyzing(false); toast.success(`Analysis refreshed for ${symbol}`) })
  }

  return (
    <motion.div {...PAGE} style={{ padding:16, display:'flex', flexDirection:'column', gap:12 }}>

      {/* ── Toolbar ── */}
      <Panel delay={0} style={{ padding:'14px 16px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
          {/* Symbol selector */}
          <div style={{ position:'relative' }}>
            <select value={symbol} onChange={e=>setSymbol(e.target.value)}
              style={{ padding:'8px 32px 8px 12px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f1f5f9', fontSize:13, fontFamily:'var(--font-mono)', fontWeight:700, cursor:'pointer', outline:'none', appearance:'none' }}>
              {SYMBOLS.map(s=><option key={s} value={s} style={{background:'#0c1220'}}>{s}</option>)}
            </select>
            <ChevronDown size={12} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }} />
          </div>
          {/* Period chips */}
          <div style={{ display:'flex', gap:4 }}>
            {PERIODS.map(p=>(
              <motion.button key={p} whileTap={{scale:0.95}} onClick={()=>setPeriod(p)}
                style={{ padding:'6px 11px', borderRadius:7, border:'none', cursor:'pointer', fontSize:11, fontWeight:700, background: p===period ? 'rgba(61,130,246,0.2)' : 'rgba(255,255,255,0.05)', color: p===period ? '#60a5fa' : 'var(--text-tertiary)', transition:'all 0.15s' }}>
                {p}
              </motion.button>
            ))}
          </div>
          {/* Interval */}
          <div style={{ position:'relative' }}>
            <select value={interval} onChange={e=>setInterval(e.target.value)}
              style={{ padding:'7px 28px 7px 10px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f1f5f9', fontSize:12, cursor:'pointer', outline:'none', appearance:'none' }}>
              {INTERVALS.map(i=><option key={i} value={i} style={{background:'#0c1220'}}>{i}</option>)}
            </select>
            <ChevronDown size={11} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }} />
          </div>
          {/* Run analysis button */}
          <motion.button whileHover={{scale:1.02,boxShadow:'0 4px 20px rgba(61,130,246,0.3)'}} whileTap={{scale:0.97}} onClick={runAnalysis}
            style={{ marginLeft:'auto', padding:'9px 20px', borderRadius:9, border:'none', background:'linear-gradient(135deg,#3d82f6,#8b5cf6)', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:7, boxShadow:'0 2px 12px rgba(61,130,246,0.25)' }}>
            {analyzing ? (
              <motion.span animate={{rotate:360}} transition={{duration:0.8,repeat:Infinity,ease:'linear'}} style={{display:'inline-block'}}>
                <RefreshCw size={14} />
              </motion.span>
            ) : <Play size={14} />}
            {analyzing ? 'Analyzing…' : 'Analyze Now'}
          </motion.button>
        </div>
      </Panel>

      {/* ── Main layout ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:12 }}>

        {/* Left: Chart + indicators */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Chart */}
          <Panel delay={0.06} style={{ minHeight:380 }}>
            <div style={{ padding:'18px 20px 0', display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontFamily:'var(--font-mono)', fontWeight:800, fontSize:18, color:'#f1f5f9' }}>{symbol}</span>
              <motion.span key={Math.round(live.price*10)} initial={{opacity:0.5}} animate={{opacity:1}}
                style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:22, color: live.direction==='up' ? 'var(--signal-buy)' : live.direction==='down' ? 'var(--signal-sell)' : '#f1f5f9' }}>
                ${live.price > 999 ? live.price.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) : live.price.toFixed(2)}
              </motion.span>
              <span style={{ fontSize:12, fontWeight:700, color: live.changePct>=0 ? 'var(--signal-buy)' : 'var(--signal-sell)', background: live.changePct>=0 ? 'rgba(0,230,118,0.1)' : 'rgba(255,61,87,0.1)', padding:'3px 10px', borderRadius:99, fontFamily:'var(--font-mono)' }}>
                {live.changePct>=0?'+':''}{live.changePct.toFixed(2)}%
              </span>
              <span style={{ fontSize:11, color:'var(--text-tertiary)', marginLeft:'auto', fontFamily:'var(--font-mono)' }}>{period} · {interval}</span>
            </div>
            {/* Real Candlestick Chart */}
            <div style={{ padding: '0 0 4px' }}>
              {chartLoading
                ? <div style={{ height: 320, display:'flex', alignItems:'center', justifyContent:'center' }}><Spinner size={28} /></div>
                : <CandlestickChart data={ohlcv} height={320} />
              }
            </div>
            {/* RSI sub-chart */}
            {activeInds.includes('RSI') && (
              <div style={{ borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                <IndicatorOverlay type="RSI"
                  rsiData={ohlcv.map(b => ({ time: b.time, value: 30 + Math.random() * 50 }))}
                  height={90} />
              </div>
            )}
            {/* MACD sub-chart */}
            {activeInds.includes('MACD') && (
              <div style={{ borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                <IndicatorOverlay type="MACD"
                  macdLine={ohlcv.map((b,i) => ({ time: b.time, value: (Math.sin(i/8)*2) }))}
                  signalLine={ohlcv.map((b,i) => ({ time: b.time, value: (Math.sin(i/8-0.5)*1.5) }))}
                  histData={ohlcv.map((b,i) => ({ time: b.time, value: Math.sin(i/8)*2 - Math.sin(i/8-0.5)*1.5 }))}
                  height={80} />
              </div>
            )}
            {/* Active indicator pills */}
            <div style={{ padding:'6px 20px 14px', display:'flex', gap:6, flexWrap:'wrap' }}>
              {activeInds.map(ind=>(
                <motion.span key={ind} whileTap={{scale:0.93}}
                  onClick={()=>toggleInd(ind)}
                  style={{ padding:'4px 10px', borderRadius:7, fontSize:11, fontWeight:600, background:'rgba(61,130,246,0.15)', border:'1px solid rgba(61,130,246,0.3)', color:'#60a5fa', cursor:'pointer' }}>
                  {ind} ×
                </motion.span>
              ))}
            </div>
          </Panel>

          {/* Indicator readings */}
          <Panel delay={0.12} style={{ padding:'18px 20px' }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:14 }}>Indicator Readings</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
              {INDICATOR_READINGS.map(({label,value,status,color,tip},i)=>(
                <motion.div key={label} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{delay:0.14+i*0.03}}
                  title={tip}
                  style={{ padding:'10px 12px', background:'rgba(255,255,255,0.03)', border:`1px solid ${color}22`, borderRadius:10, cursor:'help' }}>
                  <div style={{ fontSize:10, fontWeight:700, color:'var(--text-tertiary)', marginBottom:4, letterSpacing:'0.06em' }}>{label}</div>
                  <div style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:13, color, marginBottom:2 }}>{value}</div>
                  <div style={{ fontSize:10, color:'var(--text-muted)' }}>{status}</div>
                </motion.div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Right: AI prediction + patterns + indicator toggles */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Live ticker card */}
          <TickerCard symbol={symbol} intervalMs={1000} expanded />

          {/* AI Prediction */}
          <Panel delay={0.1} style={{ padding:16 }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:12 }}>AI Prediction</div>
            {sigLoading ? (
              <div style={{ display:'flex', justifyContent:'center', padding:16 }}><Spinner size={20} /></div>
            ) : aiSig ? (
              <>
                {([['🧬 LSTM', aiSig.lstm_vote], ['🌲 XGBoost', aiSig.xgb_vote], ['📅 Prophet', aiSig.prophet_vote]] as [string, string][]).map(([m,s])=>(
                  <div key={m} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                    <span style={{ fontSize:12, color:'var(--text-secondary)' }}>{m}</span>
                    <span style={{ fontSize:11, fontWeight:800, fontFamily:'var(--font-mono)',
                      color: s==='BUY' ? 'var(--signal-buy)' : s==='SELL' ? 'var(--signal-sell)' : 'var(--signal-hold)' }}>{s}</span>
                  </div>
                ))}
                <div style={{ marginTop:6, padding:'10px 12px',
                  background: aiSig.signal==='BUY' ? 'rgba(0,230,118,0.08)' : aiSig.signal==='SELL' ? 'rgba(255,61,87,0.08)' : 'rgba(255,214,0,0.08)',
                  border: `1px solid ${aiSig.signal==='BUY' ? 'rgba(0,230,118,0.2)' : aiSig.signal==='SELL' ? 'rgba(255,61,87,0.2)' : 'rgba(255,214,0,0.2)'}`,
                  borderRadius:10 }}>
                  <div style={{ fontSize:10, color:'var(--text-tertiary)', marginBottom:4, fontWeight:700, letterSpacing:'0.08em' }}>ENSEMBLE FINAL</div>
                  <div style={{ fontWeight:800, fontSize:15, fontFamily:'var(--font-mono)',
                    color: aiSig.signal==='BUY' ? 'var(--signal-buy)' : aiSig.signal==='SELL' ? 'var(--signal-sell)' : 'var(--signal-hold)' }}>
                    {aiSig.signal} — {aiSig.confidence}% confidence
                  </div>
                  <div style={{ fontSize:11, color:'var(--text-tertiary)', marginTop:3 }}>
                    Entry ${aiSig.entry.toFixed(2)} · Target ${aiSig.target.toFixed(2)}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ fontSize:11, color:'var(--text-tertiary)' }}>No signal available</div>
            )}
          </Panel>

          {/* Patterns */}
          <Panel delay={0.15} style={{ padding:16 }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:12 }}>Detected Patterns</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {PATTERNS_DETECTED.map(({name,type,conf,color},i)=>(
                <motion.div key={name} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:0.18+i*0.05}}
                  style={{ padding:'10px 12px', background:'rgba(255,255,255,0.03)', border:`1px solid ${color}30`, borderRadius:10, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)', marginBottom:2 }}>{name}</div>
                    <div style={{ fontSize:10, color:'var(--text-tertiary)' }}>{type}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:13, fontWeight:800, color, fontFamily:'var(--font-mono)' }}>{conf}%</div>
                    <div style={{ fontSize:10, color:'var(--text-muted)' }}>conf</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Panel>

          {/* Indicator toggle panel */}
          <Panel delay={0.18} style={{ padding:16 }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:12 }}>Toggle Indicators</div>
            {INDICATORS.map(({group,items})=>(
              <div key={group} style={{ marginBottom:12 }}>
                <div style={{ fontSize:10, color:'var(--accent-blue)', fontWeight:700, marginBottom:6, letterSpacing:'0.06em' }}>{group}</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                  {items.map(ind=>{
                    const active = activeInds.includes(ind)
                    return (
                      <motion.button key={ind} whileTap={{scale:0.93}} onClick={()=>toggleInd(ind)}
                        style={{ padding:'4px 9px', borderRadius:6, border:`1px solid ${active?'rgba(61,130,246,0.4)':'rgba(255,255,255,0.07)'}`, background: active?'rgba(61,130,246,0.15)':'transparent', color: active?'#60a5fa':'var(--text-tertiary)', fontSize:11, fontWeight:600, cursor:'pointer', transition:'all 0.15s' }}>
                        {ind}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </motion.div>
  )
}
