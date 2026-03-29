/**
 * Settings.tsx — App preferences & configuration
 */
import React from 'react'
import { motion } from 'framer-motion'
import { useSettingsStore } from '../store/useSettingsStore'
import { Settings as SettingsIcon, RefreshCw, Bell, Eye, Shield, Zap, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

const PAGE = { initial:{opacity:0,y:14}, animate:{opacity:1,y:0}, exit:{opacity:0}, transition:{duration:0.35,ease:[0.16,1,0.3,1] as const} }

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.4}}
      style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden' }}>
      <div style={{ padding:'14px 18px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ color:'var(--accent-blue)' }}>{icon}</span>
        <span style={{ fontSize:12, fontWeight:700, color:'#f1f5f9' }}>{title}</span>
      </div>
      <div style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:14 }}>{children}</div>
    </motion.div>
  )
}

function Row({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
      <div>
        <div style={{ fontSize:12, fontWeight:600, color:'var(--text-secondary)' }}>{label}</div>
        {desc && <div style={{ fontSize:10, color:'var(--text-tertiary)', marginTop:2 }}>{desc}</div>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button whileTap={{scale:0.95}} onClick={() => onChange(!value)}
      style={{
        width:44, height:24, borderRadius:12, border:'none', cursor:'pointer', flexShrink:0,
        background: value ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)',
        position:'relative', transition:'background 0.25s',
      }}>
      <motion.div animate={{ x: value ? 22 : 2 }} transition={{ type:'spring', stiffness:500, damping:30 }}
        style={{ width:18, height:18, borderRadius:9, background:'#fff', position:'absolute', top:3 }} />
    </motion.button>
  )
}

const selectStyle: React.CSSProperties = {
  padding:'6px 10px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)',
  borderRadius:8, color:'#f1f5f9', fontSize:12, fontFamily:'var(--font-sans)', cursor:'pointer', outline:'none',
}

export default function Settings() {
  const s = useSettingsStore()

  const handleSave = () => toast.success('Settings saved!')
  const handleReset = () => { s.reset(); toast('Settings reset to defaults', { icon: '🔄' }) }

  return (
    <motion.div {...PAGE} style={{ padding:16, display:'flex', flexDirection:'column', gap:14, maxWidth:700 }}>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:900, color:'#f1f5f9', margin:0 }}>Settings</h1>
          <p style={{ fontSize:11, color:'var(--text-tertiary)', margin:'4px 0 0' }}>Configure TradeMentor to your preferences</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={handleReset}
            style={{ padding:'7px 14px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'var(--text-secondary)', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            <RefreshCw size={12} /> Reset
          </motion.button>
          <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={handleSave}
            style={{ padding:'7px 16px', background:'var(--accent-blue)', border:'none', borderRadius:8, color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            <SettingsIcon size={12} /> Save
          </motion.button>
        </div>
      </div>

      <Section title="Market Defaults" icon={<Globe size={14}/>}>
        <Row label="Default Symbol" desc="Symbol loaded on app start">
          <select value={s.defaultSymbol} onChange={e=>s.update({defaultSymbol:e.target.value})} style={selectStyle}>
            {['AAPL','TSLA','BTC-USD','ETH-USD','NVDA','MSFT'].map(sym=><option key={sym} value={sym} style={{background:'#0c1220'}}>{sym}</option>)}
          </select>
        </Row>
        <Row label="Default Period">
          <select value={s.defaultPeriod} onChange={e=>s.update({defaultPeriod:e.target.value})} style={selectStyle}>
            {['1M','3M','6M','1Y','2Y','5Y'].map(p=><option key={p} value={p} style={{background:'#0c1220'}}>{p}</option>)}
          </select>
        </Row>
        <Row label="Default Interval">
          <select value={s.defaultInterval} onChange={e=>s.update({defaultInterval:e.target.value})} style={selectStyle}>
            {['1m','5m','15m','1h','4h','1D','1W'].map(p=><option key={p} value={p} style={{background:'#0c1220'}}>{p}</option>)}
          </select>
        </Row>
      </Section>

      <Section title="Live Data" icon={<Zap size={14}/>}>
        <Row label="Auto Refresh" desc="Automatically refresh prices and signals">
          <Toggle value={s.autoRefresh} onChange={v=>s.update({autoRefresh:v})} />
        </Row>
        <Row label="Refresh Interval" desc="How often to refresh data (seconds)">
          <select value={s.refreshInterval} onChange={e=>s.update({refreshInterval:+e.target.value})} style={selectStyle}>
            {[10,30,60,120].map(n=><option key={n} value={n} style={{background:'#0c1220'}}>{n}s</option>)}
          </select>
        </Row>
      </Section>

      <Section title="Interface" icon={<Eye size={14}/>}>
        <Row label="Show Tooltips" desc="Explanatory tooltips on indicators">
          <Toggle value={s.showTooltips} onChange={v=>s.update({showTooltips:v})} />
        </Row>
        <Row label="Sound Alerts" desc="Play a sound on new signals">
          <Toggle value={s.soundAlerts} onChange={v=>s.update({soundAlerts:v})} />
        </Row>
      </Section>

      <Section title="Risk Management" icon={<Shield size={14}/>}>
        <Row label="Risk Level" desc="Affects paper trading suggestions">
          <select value={s.riskLevel} onChange={e=>s.update({riskLevel:e.target.value as any})} style={selectStyle}>
            <option value="conservative" style={{background:'#0c1220'}}>Conservative</option>
            <option value="moderate"     style={{background:'#0c1220'}}>Moderate</option>
            <option value="aggressive"   style={{background:'#0c1220'}}>Aggressive</option>
          </select>
        </Row>
      </Section>

      {/* Disclaimer */}
      <div style={{ background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)', borderRadius:10, padding:'12px 16px', fontSize:11, color:'var(--accent-amber)', lineHeight:1.6 }}>
        ⚠️ <strong>Educational Disclaimer:</strong> TradeMentor is a 100% educational platform. All signals and predictions are for learning purposes only and should NOT be used for real trading decisions. Markets are unpredictable. Always consult a licensed financial advisor.
      </div>
    </motion.div>
  )
}
