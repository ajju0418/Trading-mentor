/**
 * Learn.tsx — Learning modules: lessons, indicator explainer, pattern guide
 */
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import LessonCard, { type Lesson } from '../components/learning/LessonCard'
import IndicatorExplainer from '../components/learning/IndicatorExplainer'
import PatternGuide from '../components/learning/PatternGuide'
import { BookOpen, TrendingUp, BarChart2, Brain } from 'lucide-react'

const PAGE = { initial:{opacity:0,y:14}, animate:{opacity:1,y:0}, exit:{opacity:0}, transition:{duration:0.35,ease:[0.16,1,0.3,1] as const} }

const LESSONS: Lesson[] = [
  { id:'1',  title:'What is the Stock Market?',       description:'Learn how stocks, exchanges, and trading work at a fundamental level.',                 track:'Beginner',     duration:'8 min',  completed:true,  icon:'📈' },
  { id:'2',  title:'Candlestick Charts Explained',    description:'Understand OHLC data and how to read candlestick patterns to identify trends.',         track:'Beginner',     duration:'10 min', completed:true,  icon:'🕯️' },
  { id:'3',  title:'Support & Resistance Levels',     description:'Discover key price zones where buying and selling pressure historically converge.',      track:'Beginner',     duration:'12 min', completed:false, icon:'📊' },
  { id:'4',  title:'Moving Averages (SMA & EMA)',     description:'Master the most widely used trend indicators and how to use crossovers for signals.',   track:'Intermediate', duration:'15 min', completed:false, icon:'📉' },
  { id:'5',  title:'RSI — Momentum Trading',          description:'Use the Relative Strength Index to identify overbought and oversold conditions.',       track:'Intermediate', duration:'12 min', completed:false, icon:'⚡' },
  { id:'6',  title:'MACD Deep Dive',                  description:'Learn to read MACD histograms, signal line crossovers, and divergence patterns.',       track:'Intermediate', duration:'14 min', completed:false, icon:'🔍' },
  { id:'7',  title:'Bollinger Bands & Volatility',    description:'Trade volatility expansions and mean-reversion setups with Bollinger Bands.',           track:'Intermediate', duration:'11 min', completed:false, icon:'🎯' },
  { id:'8',  title:'Risk Management Fundamentals',    description:'Position sizing, stop-loss placement, and the 1% risk rule every trader must know.',   track:'Intermediate', duration:'18 min', completed:false, icon:'🛡️' },
  { id:'9',  title:'Chart Pattern Mastery',           description:'Identify and trade Head & Shoulders, Cup & Handle, flags, and triangles.',             track:'Advanced',     duration:'20 min', locked:true,     icon:'🏆' },
  { id:'10', title:'ML-Based Trading Signals',        description:'Understand how XGBoost, LSTM, and ensemble models generate Buy/Sell predictions.',    track:'Advanced',     duration:'25 min', locked:true,     icon:'🤖' },
  { id:'11', title:'Backtesting Strategies',          description:'Validate your trading strategy with historical data before risking real capital.',      track:'Advanced',     duration:'20 min', locked:true,     icon:'🔄' },
  { id:'12', title:'Portfolio Management',            description:'Diversification, rebalancing, correlation analysis, and long-term wealth building.',    track:'Advanced',     duration:'22 min', locked:true,     icon:'💼' },
]

const INDICATOR_TOPICS = ['RSI', 'MACD', 'Bollinger Bands', 'EMA', 'ATR', 'ADX', 'VWAP', 'Stochastic']
const TRACKS = ['All', 'Beginner', 'Intermediate', 'Advanced'] as const

export default function Learn() {
  const [track,       setTrack]       = useState<typeof TRACKS[number]>('All')
  const [activeTab,   setActiveTab]   = useState<'lessons' | 'indicators' | 'patterns'>('lessons')
  const [explainInd,  setExplainInd]  = useState<string | null>(null)

  const filtered = track === 'All' ? LESSONS : LESSONS.filter(l => l.track === track)
  const completed = LESSONS.filter(l => l.completed).length

  const tabs = [
    { id:'lessons',    label:'Lessons',    icon:<BookOpen size={13}/> },
    { id:'indicators', label:'Indicators', icon:<TrendingUp size={13}/> },
    { id:'patterns',   label:'Patterns',   icon:<BarChart2 size={13}/> },
  ] as const

  return (
    <motion.div {...PAGE} style={{ padding:16, display:'flex', flexDirection:'column', gap:14 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:900, color:'#f1f5f9', margin:0, letterSpacing:'-0.02em' }}>Trading Academy</h1>
          <p style={{ fontSize:11, color:'var(--text-tertiary)', margin:'4px 0 0' }}>
            {completed}/{LESSONS.length} lessons completed · Learn to trade for free
          </p>
        </div>
        {/* Progress bar */}
        <div style={{ width:200 }}>
          <div style={{ fontSize:9, color:'var(--text-tertiary)', marginBottom:4, textAlign:'right' }}>{Math.round((completed/LESSONS.length)*100)}%</div>
          <div style={{ height:4, background:'rgba(255,255,255,0.08)', borderRadius:99 }}>
            <motion.div initial={{width:0}} animate={{width:`${(completed/LESSONS.length)*100}%`}} transition={{duration:1, ease:'easeOut'}}
              style={{ height:'100%', background:'linear-gradient(90deg,#3d82f6,#8b5cf6)', borderRadius:99 }} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, background:'rgba(255,255,255,0.04)', padding:4, borderRadius:10, width:'fit-content' }}>
        {tabs.map(t => (
          <motion.button key={t.id} whileHover={{scale:1.02}} whileTap={{scale:0.98}}
            onClick={() => setActiveTab(t.id)}
            style={{
              display:'flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:7, border:'none',
              background: activeTab===t.id ? 'rgba(255,255,255,0.08)' : 'transparent',
              color: activeTab===t.id ? '#f1f5f9' : 'var(--text-tertiary)',
              fontSize:12, fontWeight:700, cursor:'pointer',
              transition:'all 0.2s',
            }}>
            {t.icon}{t.label}
          </motion.button>
        ))}
      </div>

      {/* Lessons tab */}
      {activeTab === 'lessons' && (
        <>
          {/* Track filter */}
          <div style={{ display:'flex', gap:6 }}>
            {TRACKS.map(t => (
              <motion.button key={t} whileHover={{scale:1.04}} whileTap={{scale:0.96}}
                onClick={() => setTrack(t)}
                style={{
                  padding:'5px 14px', borderRadius:20, border:'1px solid', fontSize:11, fontWeight:700, cursor:'pointer',
                  background: track===t ? 'var(--accent-blue-muted)' : 'transparent',
                  borderColor: track===t ? 'var(--accent-blue-border)' : 'rgba(255,255,255,0.1)',
                  color: track===t ? 'var(--accent-blue)' : 'var(--text-tertiary)',
                }}>
                {t}
              </motion.button>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:12 }}>
            {filtered.map((l, i) => (
              <LessonCard key={l.id} {...l} delay={i * 0.05}
                onClick={() => !l.locked && alert(`Opening lesson: ${l.title}`)} />
            ))}
          </div>
        </>
      )}

      {/* Indicators tab */}
      {activeTab === 'indicators' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:10 }}>
          {INDICATOR_TOPICS.map((ind, i) => (
            <motion.button key={ind} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
              whileHover={{y:-2, borderColor:'rgba(61,130,246,0.4)'}} whileTap={{scale:0.97}}
              onClick={() => setExplainInd(ind)}
              style={{
                background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)',
                borderRadius:12, padding:'16px', cursor:'pointer', textAlign:'left',
                transition:'all 0.2s',
              }}>
              <Brain size={16} color="var(--accent-blue)" style={{ marginBottom:8 }} />
              <div style={{ fontSize:13, fontWeight:700, color:'#f1f5f9' }}>{ind}</div>
              <div style={{ fontSize:10, color:'var(--text-tertiary)', marginTop:4 }}>Click to learn →</div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Patterns tab */}
      {activeTab === 'patterns' && <PatternGuide />}

      {/* Indicator explainer drawer */}
      <IndicatorExplainer indicator={explainInd} onClose={() => setExplainInd(null)} />
    </motion.div>
  )
}
