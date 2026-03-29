/**
 * Simulator.tsx — Paper trading simulator page
 */
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, X, RotateCcw } from 'lucide-react'
import OrderEntryPanel from '../components/simulator/OrderEntryPanel'
import TickerCard from '../components/dashboard/TickerCard'
import { useLivePrice } from '../hooks/useLivePrice'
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

interface Position { id:string; symbol:string; side:'buy'|'sell'; qty:number; entry:number; current:number }
interface Trade    { id:string; symbol:string; side:'buy'|'sell'; qty:number; entry:number; exit:number; pnl:number; date:string }

const INITIAL_POSITIONS: Position[] = [
  { id:'1', symbol:'AAPL', side:'buy', qty:5,  entry:183.20, current:185.50 },
  { id:'2', symbol:'TSLA', side:'buy', qty:2,  entry:251.80, current:248.10 },
  { id:'3', symbol:'ETH-USD', side:'buy', qty:1, entry:3320.00, current:3480.00 },
]

const INITIAL_TRADES: Trade[] = [
  { id:'t1', symbol:'AAPL', side:'buy', qty:10, entry:178.30, exit:185.50, pnl:72.00,   date:'Mar 28' },
  { id:'t2', symbol:'BTC-USD', side:'buy', qty:1, entry:65200, exit:67250, pnl:2050.00, date:'Mar 27' },
  { id:'t3', symbol:'TSLA', side:'sell', qty:3, entry:262.00, exit:248.10, pnl:41.70,   date:'Mar 26' },
  { id:'t4', symbol:'NVDA', side:'buy', qty:2, entry:871.00, exit:845.00, pnl:-52.00,  date:'Mar 25' },
]

export default function Simulator() {
  const [symbol, setSymbol] = useState('AAPL')
  const [positions, setPositions] = useState<Position[]>(INITIAL_POSITIONS)
  const [trades,    setTrades]    = useState<Trade[]>(INITIAL_TRADES)
  const [capital]                  = useState(10000)
  const live = useLivePrice({ symbol })

  const portfolioValue = capital + positions.reduce((acc,p) => acc + (p.current - p.entry) * p.qty, 0) + trades.reduce((acc,t)=>acc+t.pnl,0)
  const totalPnl       = portfolioValue - capital
  const isUp           = totalPnl >= 0

  const closePosition = (id: string) => {
    const pos = positions.find(p=>p.id===id)
    if(!pos) return
    const pnl = (pos.current-pos.entry)*pos.qty
    setTrades(t => [{id:`t${Date.now()}`,symbol:pos.symbol,side:pos.side,qty:pos.qty,entry:pos.entry,exit:pos.current,pnl,date:'Today'},...t])
    setPositions(p => p.filter(x=>x.id!==id))
    toast.success(`Closed ${pos.symbol} — ${pnl>=0?'+':''}$${pnl.toFixed(2)}`)
  }

  return (
    <motion.div {...PAGE} style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>

      {/* ── Portfolio header ── */}
      <Panel delay={0} style={{padding:'20px 24px'}}>
        <div style={{display:'flex',alignItems:'center',gap:24,flexWrap:'wrap'}}>
          <div>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:'var(--text-tertiary)',marginBottom:6}}>Total Portfolio Value</div>
            <div style={{fontFamily:'var(--font-mono)',fontWeight:900,fontSize:32,color:'#f1f5f9',letterSpacing:'-0.03em'}}>
              ${portfolioValue.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
            </div>
            <div style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:15,color:isUp?'var(--signal-buy)':'var(--signal-sell)',marginTop:4}}>
              {isUp?'▲':'▼'} {isUp?'+':''}${Math.abs(totalPnl).toFixed(2)} ({((totalPnl/capital)*100).toFixed(1)}%)
            </div>
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
            {[
              {l:'Starting Capital', v:`$${capital.toLocaleString()}`,     c:'var(--text-secondary)'},
              {l:'Open Positions',   v:`${positions.length}`,             c:'var(--accent-blue)'},
              {l:'Total Trades',     v:`${trades.length}`,                c:'var(--text-secondary)'},
              {l:'Win Rate',         v:`${Math.round((trades.filter(t=>t.pnl>0).length/trades.length)*100)}%`, c:'var(--signal-hold)'},
            ].map(({l,v,c})=>(
              <div key={l} style={{padding:'10px 16px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:12}}>
                <div style={{fontSize:10,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'var(--text-tertiary)',marginBottom:4}}>{l}</div>
                <div style={{fontFamily:'var(--font-mono)',fontWeight:800,fontSize:16,color:c}}>{v}</div>
              </div>
            ))}
          </div>
          <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={()=>{setPositions([]);setTrades([]);toast('Portfolio reset ↺')}}
            style={{marginLeft:'auto',padding:'8px 16px',borderRadius:9,border:'1px solid rgba(255,255,255,0.1)',background:'rgba(255,255,255,0.05)',color:'var(--text-secondary)',cursor:'pointer',fontSize:12,fontWeight:600,display:'flex',alignItems:'center',gap:6}}>
            <RotateCcw size={13}/> Reset
          </motion.button>
        </div>
      </Panel>

      {/* ── Ticker row ── */}
      <div style={{display:'flex',gap:10,overflowX:'auto',paddingBottom:4}}>
        {['AAPL','BTC-USD','TSLA','ETH-USD','NVDA'].map((s,i)=>(
          <motion.div key={s} initial={{opacity:0,y:10}} animate={{opacity:1,y:0,transition:{delay:i*0.05}}}
            style={{flexShrink:0,outline:s===symbol?'2px solid rgba(61,130,246,0.4)':'none',borderRadius:20}}>
            <TickerCard symbol={s} intervalMs={700+i*60} onClick={setSymbol}/>
          </motion.div>
        ))}
      </div>

      {/* ── Main layout ── */}
      <div style={{display:'grid',gridTemplateColumns:'320px 1fr',gap:12}}>

        {/* Order entry */}
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <Panel delay={0.1} style={{overflow:'visible'}}>
            <div style={{padding:'14px 16px 0',fontSize:10,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:'var(--text-tertiary)'}}>
              Place Order · {symbol}
            </div>
            <OrderEntryPanel symbol={symbol} currentPrice={live.price} availableCapital={3840}
              aiSignal={{side:'buy',entry:live.price,target:live.price*1.05,stopLoss:live.price*0.977,confidence:78}}
              onSubmit={order=>{
                const p:Position={id:String(Date.now()),symbol:order.symbol,side:order.side as 'buy'|'sell',qty:Number(order.quantity),entry:live.price,current:live.price}
                setPositions(prev=>[p,...prev])
                toast.success(`📄 Paper ${order.side.toUpperCase()} ${order.quantity} ${order.symbol} @ $${live.price.toFixed(2)}`)
              }}/>
          </Panel>
        </div>

        {/* Positions + History */}
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {/* Open positions */}
          <Panel delay={0.12} style={{padding:'18px 20px'}}>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:'var(--text-tertiary)',marginBottom:14}}>
              Open Positions ({positions.length})
            </div>
            {positions.length===0 ? (
              <div style={{textAlign:'center',padding:'24px 0',color:'var(--text-muted)',fontSize:13}}>No open positions</div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                <AnimatePresence>
                  {positions.map((pos)=>{
                    const pnl = (pos.current - pos.entry) * pos.qty
                    const pnlPct = ((pos.current-pos.entry)/pos.entry)*100
                    const up = pnl >= 0
                    return (
                      <motion.div key={pos.id} initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:20,height:0}} layout
                        style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px',background:'rgba(255,255,255,0.03)',border:`1px solid ${up?'rgba(0,230,118,0.15)':'rgba(255,61,87,0.15)'}`,borderRadius:12}}>
                        <div style={{width:36,height:36,borderRadius:10,background:pos.side==='buy'?'rgba(0,230,118,0.15)':'rgba(255,61,87,0.15)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                          {pos.side==='buy'?<TrendingUp size={16} color="var(--signal-buy)"/>:<TrendingDown size={16} color="var(--signal-sell)"/>}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:3}}>
                            <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:14,color:'#f1f5f9'}}>{pos.symbol}</span>
                            <span style={{fontSize:10,fontWeight:700,color:pos.side==='buy'?'var(--signal-buy)':'var(--signal-sell)',background:pos.side==='buy'?'rgba(0,230,118,0.1)':'rgba(255,61,87,0.1)',padding:'2px 7px',borderRadius:99}}>{pos.side.toUpperCase()}</span>
                            <span style={{fontSize:11,color:'var(--text-tertiary)',fontFamily:'var(--font-mono)'}}>{pos.qty} shares</span>
                          </div>
                          <div style={{fontSize:11,color:'var(--text-tertiary)',fontFamily:'var(--font-mono)'}}>
                            Entry: ${pos.entry.toFixed(2)} → ${pos.current.toFixed(2)}
                          </div>
                        </div>
                        <div style={{textAlign:'right'}}>
                          <div style={{fontFamily:'var(--font-mono)',fontWeight:800,fontSize:15,color:up?'var(--signal-buy)':'var(--signal-sell)'}}>
                            {up?'+':''}${pnl.toFixed(2)}
                          </div>
                          <div style={{fontSize:11,fontFamily:'var(--font-mono)',color:up?'rgba(0,230,118,0.6)':'rgba(255,61,87,0.6)'}}>
                            {pnlPct>=0?'+':''}{pnlPct.toFixed(2)}%
                          </div>
                        </div>
                        <motion.button whileHover={{scale:1.08,background:'rgba(255,61,87,0.15)'}} whileTap={{scale:0.93}}
                          onClick={()=>closePosition(pos.id)}
                          style={{width:30,height:30,borderRadius:8,border:'1px solid rgba(255,61,87,0.2)',background:'rgba(255,61,87,0.08)',color:'var(--signal-sell)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'background 0.15s'}}>
                          <X size={13}/>
                        </motion.button>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            )}
          </Panel>

          {/* Trade history */}
          <Panel delay={0.16} style={{padding:'18px 20px'}}>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:'var(--text-tertiary)',marginBottom:14}}>
              Trade History ({trades.length})
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {trades.map((t,i)=>{
                const up=t.pnl>=0
                return (
                  <motion.div key={t.id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.2+i*0.03}}
                    style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)',borderRadius:10}}>
                    <div style={{width:6,height:6,borderRadius:'50%',background:up?'var(--signal-buy)':'var(--signal-sell)',flexShrink:0}}/>
                    <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:13,color:'#f1f5f9',flex:1}}>{t.symbol}</span>
                    <span style={{fontSize:11,color:'var(--text-tertiary)',fontFamily:'var(--font-mono)'}}>{t.side.toUpperCase()} {t.qty}×</span>
                    <span style={{fontSize:11,color:'var(--text-muted)',fontFamily:'var(--font-mono)'}}>@${t.entry.toFixed(2)}→${t.exit.toFixed(2)}</span>
                    <span style={{fontFamily:'var(--font-mono)',fontWeight:700,fontSize:13,color:up?'var(--signal-buy)':'var(--signal-sell)',minWidth:70,textAlign:'right'}}>
                      {up?'+':''}${t.pnl.toFixed(2)}
                    </span>
                    <span style={{fontSize:10,color:'var(--text-muted)',minWidth:40,textAlign:'right'}}>{t.date}</span>
                  </motion.div>
                )
              })}
            </div>
          </Panel>
        </div>
      </div>
    </motion.div>
  )
}
