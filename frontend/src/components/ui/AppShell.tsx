/**
 * AppShell.tsx
 * Persistent outer layout — Sidebar + Navbar wrap all pages.
 * The <children> slot is the active page content.
 */
import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, TrendingUp, Gamepad2, RotateCcw,
  BookOpen, Settings, ChevronLeft, ChevronRight,
  Bell, Search, Zap, User, Shield,
} from 'lucide-react'
import { usePortfolioStore } from '../../store/usePortfolioStore'

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 0 },
  { path: '/analyze',   label: 'Analyze',   icon: TrendingUp,      badge: 0 },
  { path: '/simulate',  label: 'Simulate',  icon: Gamepad2,        badge: 3 },
  { path: '/backtest',  label: 'Backtest',  icon: RotateCcw,       badge: 0 },
  { path: '/learn',     label: 'Learn',     icon: BookOpen,        badge: 5 },
  { path: '/settings',  label: 'Settings',  icon: Settings,        badge: 0 },
]

const WATCHLIST = ['AAPL', 'BTC-USD', 'TSLA', 'ETH-USD', 'NVDA', 'SOL-USD']

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch]       = useState('')
  const location  = useLocation()
  const navigate  = useNavigate()
  const { capital, positions, trades } = usePortfolioStore()

  const portfolioValue = capital
    + positions.reduce((s, p) => s + (p.current - p.entry) * p.qty * (p.side === 'sell' ? -1 : 1), 0)
    + trades.reduce((s, t) => s + t.pnl, 0)
  const pnl  = portfolioValue - 10_000
  const isUp = pnl >= 0

  return (
    <div style={{
      display: 'grid',
      gridTemplateAreas: `"sidebar navbar" "sidebar page"`,
      gridTemplateColumns: collapsed ? '64px 1fr' : '220px 1fr',
      gridTemplateRows: '56px 1fr',
      height: '100dvh',
      width: '100vw',
      background: 'var(--bg-void)',
      transition: 'grid-template-columns 0.3s cubic-bezier(0.16,1,0.3,1)',
      overflow: 'hidden',
    }}>

      {/* ── Navbar ───────────────────────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16,1,0.3,1] }}
        style={{
          gridArea: 'navbar',
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 20px',
          background: 'rgba(7,11,24,0.85)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          zIndex: 50,
        }}
      >
        {/* Brand mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg, #3d82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(61,130,246,0.4)', flexShrink: 0,
          }}>
            <Zap size={15} color="#fff" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
                style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: '#f1f5f9', whiteSpace: 'nowrap' }}
              >
                TradeMentor
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', flex: '0 0 240px' }}>
          <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value.toUpperCase())}
            onKeyDown={e => { if (e.key === 'Enter' && search.trim()) { navigate(`/analyze?symbol=${search.trim()}`); setSearch('') } }}
            placeholder="Search symbol…"
            style={{
              width: '100%', padding: '7px 12px 7px 32px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, color: '#f1f5f9',
              fontSize: 13, outline: 'none',
              fontFamily: 'var(--font-sans)',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={e => { e.target.style.borderColor = 'rgba(61,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(61,130,246,0.1)' }}
            onBlur={e  => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none' }}
          />
        </div>

        {/* Watchlist quick-chips */}
        <div style={{ display: 'flex', gap: 5, overflowX: 'auto', flex: 1 }}>
          {WATCHLIST.map(s => (
            <motion.button key={s} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
              onClick={() => navigate(`/analyze?symbol=${s}`)}
              style={{
                padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
                border: '1px solid rgba(255,255,255,0.07)',
                background: 'transparent',
                color: 'var(--text-secondary)', fontSize: 11,
                fontWeight: 600, fontFamily: 'var(--font-mono)',
                whiteSpace: 'nowrap', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(61,130,246,0.4)'; (e.currentTarget as HTMLElement).style.color = '#60a5fa' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)' }}
            >
              {s}
            </motion.button>
          ))}
        </div>

        {/* Right: paper badge + bell + avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto', flexShrink: 0 }}>
          <div style={{
            padding: '4px 10px', borderRadius: 6,
            background: 'rgba(255,214,0,0.1)',
            border: '1px solid rgba(255,214,0,0.2)',
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 10, fontWeight: 800, color: '#ffd600', letterSpacing: '0.06em',
          }}>
            <Shield size={10} /> PAPER
          </div>
          <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}
            style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bell size={14} />
          </motion.button>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #3d82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 0 12px rgba(61,130,246,0.35)' }}>
            <User size={14} color="#fff" />
          </div>
        </div>
      </motion.header>

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 220 }}
        transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }}
        style={{
          gridArea: 'sidebar',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          background: 'rgba(7,11,24,0.75)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          zIndex: 40,
        }}
      >
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ path, label, icon: Icon, badge }) => {
            const active = location.pathname === path
            return (
              <motion.button
                key={path}
                onClick={() => navigate(path)}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                title={collapsed ? label : undefined}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 10px', borderRadius: 10, border: 'none',
                  background: active
                    ? 'linear-gradient(135deg, rgba(61,130,246,0.18), rgba(139,92,246,0.1))'
                    : 'transparent',
                  boxShadow: active ? '0 0 0 1px rgba(61,130,246,0.2)' : 'none',
                  color: active ? '#60a5fa' : 'var(--text-tertiary)',
                  cursor: 'pointer', width: '100%', textAlign: 'left',
                  transition: 'background 0.15s, color 0.15s',
                  flexShrink: 0,
                }}
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.18 }}
                      style={{ fontSize: 13, fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', flex: 1 }}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {badge > 0 && !collapsed && (
                  <span style={{ background: 'var(--accent-blue)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 99 }}>
                    {badge}
                  </span>
                )}
              </motion.button>
            )
          })}
        </nav>

        {/* Portfolio mini card */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ margin: 8, padding: '12px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12 }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: 5 }}>Portfolio</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 16, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
                ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-mono)', color: isUp ? 'var(--signal-buy)' : 'var(--signal-sell)', marginTop: 2 }}>
                {isUp ? '▲' : '▼'} {isUp ? '+' : ''}${Math.abs(pnl).toFixed(2)} ({((pnl / 10000) * 100).toFixed(1)}%)
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse toggle */}
        <motion.button
          onClick={() => setCollapsed(c => !c)}
          whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}
          style={{
            margin: '8px auto', width: 32, height: 32, borderRadius: 8,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--text-tertiary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </motion.button>
      </motion.aside>

      {/* ── Page content ─────────────────────────────────────── */}
      <main style={{ gridArea: 'page', overflow: 'auto', position: 'relative' }}>
        {children}
      </main>
    </div>
  )
}
