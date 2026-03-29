/**
 * Dashboard.tsx — Main dashboard: market overview + stock grid + signal panel
 */
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import MarketOverview from '../components/dashboard/MarketOverview'
import StockCard from '../components/dashboard/StockCard'
import PredictionCard from '../components/dashboard/PredictionCard'
import SignalMarkers from '../components/charts/SignalMarkers'
import CandlestickChart from '../components/charts/CandlestickChart'
import { marketApi, generateMockOHLCV, type AISignal, type OHLCVBar } from '../services/api'
import { useMarketStore } from '../store/useMarketStore'
import { Spinner } from '../components/ui/Loader'
import { RefreshCw, Zap } from 'lucide-react'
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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:10 }}>{children}</div>
}

const WATCHLIST_SIGNALS: Record<string, { signal: AISignal['signal'], conf: number }> = {
  'AAPL':    { signal: 'BUY',  conf: 82 },
  'BTC-USD': { signal: 'BUY',  conf: 77 },
  'TSLA':    { signal: 'HOLD', conf: 61 },
  'ETH-USD': { signal: 'BUY',  conf: 74 },
  'NVDA':    { signal: 'SELL', conf: 69 },
  'SOL-USD': { signal: 'BUY',  conf: 85 },
}

export default function Dashboard() {
  const { symbol, watchlist } = useMarketStore()
  const [ohlcv,   setOhlcv]   = useState<OHLCVBar[]>([])
  const [aiSignal, setSignal] = useState<AISignal | null>(null)
  const [loading,  setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      marketApi.getOHLCV(symbol, '3M', '1D'),
      marketApi.getSignal(symbol),
    ]).then(([bars, sig]) => {
      setOhlcv(bars)
      setSignal(sig)
    }).finally(() => setLoading(false))
  }, [symbol])

  const refresh = () => {
    setLoading(true)
    marketApi.getSignal(symbol).then(setSignal).finally(() => {
      setLoading(false)
      toast.success('Signals refreshed')
    })
  }

  return (
    <motion.div {...PAGE} style={{ padding:16, display:'flex', flexDirection:'column', gap:14 }}>

      {/* Market ticker bar */}
      <MarketOverview />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:14 }}>

        {/* ── Left column ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

          {/* Chart panel */}
          <Panel delay={0.05}>
            <div style={{ padding:'14px 16px 10px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:15, fontWeight:800, color:'#f1f5f9', fontFamily:'var(--font-mono)' }}>{symbol}</div>
                <div style={{ fontSize:10, color:'var(--text-tertiary)', marginTop:2 }}>3-Month Candlestick</div>
              </div>
              <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
                onClick={refresh}
                style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 12px', background:'var(--accent-blue-muted)', border:'1px solid var(--accent-blue-border)', borderRadius:8, color:'var(--accent-blue)', fontSize:11, fontWeight:700, cursor:'pointer' }}>
                {loading ? <Spinner size={12} /> : <RefreshCw size={12} />}
                Refresh
              </motion.button>
            </div>
            <CandlestickChart data={ohlcv} height={340} />
          </Panel>

          {/* Watchlist grid */}
          <div>
            <SectionTitle>Watchlist</SectionTitle>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
              {watchlist.map((s, i) => (
                <StockCard key={s} symbol={s} signal={WATCHLIST_SIGNALS[s]?.signal ?? 'HOLD'} confidence={WATCHLIST_SIGNALS[s]?.conf ?? 65} delay={i * 0.05} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

          {/* AI Signal */}
          <Panel delay={0.1}>
            <div style={{ padding:'14px 16px 10px', display:'flex', alignItems:'center', gap:8, borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
              <Zap size={14} color="var(--accent-blue)" />
              <span style={{ fontSize:11, fontWeight:700, color:'#f1f5f9' }}>AI Signal</span>
            </div>
            <SignalMarkers signal={aiSignal} />
          </Panel>

          {/* Prediction */}
          <Panel delay={0.15}>
            <PredictionCard signal={aiSignal} loading={loading} />
          </Panel>

          {/* Educational disclaimer */}
          <div style={{ background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)', borderRadius:10, padding:'10px 14px', fontSize:10, color:'var(--accent-amber)', lineHeight:1.5 }}>
            ⚠️ <strong>Educational only.</strong> These signals are based on historical patterns and should NOT be used for real trading decisions.
          </div>
        </div>
      </div>
    </motion.div>
  )
}
