/**
 * DashboardLayout.tsx
 * ─────────────────────────────────────────────────────────────
 * Senior-grade CSS Grid dashboard layout for TradeMentor.
 * Four panels: CandlestickChart | OrderBook | TradeEntry | Portfolio
 * Glassmorphism surfaces · Framer Motion entrance · Fully responsive
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, TrendingUp, Gamepad2, RotateCcw,
  BookOpen, Settings, ChevronLeft, ChevronRight,
  Bell, Search, User, Zap,
} from 'lucide-react';

// ── Type Definitions ─────────────────────────────────────────
interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardLayoutProps {
  children?: React.ReactNode;
  /** Slot props for named panel injection */
  chartPanel?:     React.ReactNode;
  orderBookPanel?: React.ReactNode;
  tradePanel?:     React.ReactNode;
  portfolioPanel?: React.ReactNode;
  activeSymbol?:   string;
  onSymbolChange?: (symbol: string) => void;
}

// ── Constants ────────────────────────────────────────────────
const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard',  icon: <LayoutDashboard size={18} /> },
  { id: 'analyze',   label: 'Analyze',    icon: <TrendingUp size={18} /> },
  { id: 'simulate',  label: 'Simulate',   icon: <Gamepad2 size={18} />, badge: 2 },
  { id: 'backtest',  label: 'Backtest',   icon: <RotateCcw size={18} /> },
  { id: 'learn',     label: 'Learn',      icon: <BookOpen size={18} />, badge: 5 },
  { id: 'settings',  label: 'Settings',   icon: <Settings size={18} /> },
];

const WATCHLIST = ['AAPL', 'BTC-USD', 'TSLA', 'ETH-USD', 'NVDA', 'SOL-USD'];

// ── Animation Variants ───────────────────────────────────────
const sidebarVariants = {
  expanded:  { width: 220, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  collapsed: { width:  64, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
};

const panelVariants = {
  hidden:  { opacity: 0, y: 16, scale: 0.98 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay,
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const navLabelVariants = {
  expanded:  { opacity: 1, x: 0,   width: 'auto', transition: { duration: 0.25, delay: 0.1 } },
  collapsed: { opacity: 0, x: -10, width: 0,      transition: { duration: 0.15 } },
};

// ── Sub-components ───────────────────────────────────────────

/** Glass panel wrapper — all four grid cells use this */
const GlassPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  label?: string;
}> = ({ children, className = '', style, delay = 0, label }) => (
  <motion.div
    variants={panelVariants}
    initial="hidden"
    animate="visible"
    custom={delay}
    className={`glass-panel-inner ${className}`}
    style={{
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 'var(--radius-xl)',
      boxShadow: `
        0 8px 32px rgba(0,0,0,0.45),
        0 1px 0 rgba(255,255,255,0.05) inset,
        0 -1px 0 rgba(0,0,0,0.2) inset
      `,
      overflow: 'hidden',
      position: 'relative',
      ...style,
    }}
    whileHover={{
      borderColor: 'rgba(255,255,255,0.11)',
      boxShadow: `
        0 12px 40px rgba(0,0,0,0.55),
        0 0 0 1px rgba(61,130,246,0.08),
        0 1px 0 rgba(255,255,255,0.07) inset
      `,
      transition: { duration: 0.2 },
    }}
  >
    {/* Top edge gradient line */}
    <div
      aria-hidden="true"
      style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
        pointerEvents: 'none',
      }}
    />
    {label && (
      <div
        style={{
          position: 'absolute', top: 12, left: 16,
          fontSize: 10, fontWeight: 700, letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.25)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {label}
      </div>
    )}
    {children}
  </motion.div>
);

/** Top navbar */
const Navbar: React.FC<{ symbol: string; onSymbolChange: (s: string) => void }> = ({
  symbol, onSymbolChange,
}) => {
  const [searchVal, setSearchVal] = useState(symbol);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16,1,0.3,1] } }}
      style={{
        gridArea: 'navbar',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '0 20px',
        height: 'var(--navbar-height)',
        background: 'rgba(7,11,24,0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 50,
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
        <div style={{
          width: 30, height: 30,
          background: 'linear-gradient(135deg, #3d82f6, #8b5cf6)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 16px rgba(61,130,246,0.4)',
        }}>
          <Zap size={16} color="#fff" />
        </div>
        <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: '#f1f5f9' }}>
          TradeMentor
        </span>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', flex: '0 0 260px' }}>
        <Search
          size={14}
          style={{
            position: 'absolute', left: 12, top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-tertiary)',
          }}
        />
        <input
          value={searchVal}
          onChange={e => setSearchVal(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && onSymbolChange(searchVal)}
          placeholder="Search symbol…"
          style={{
            width: '100%',
            padding: '7px 12px 7px 34px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8,
            color: '#f1f5f9',
            fontSize: 13,
            fontFamily: 'var(--font-sans)',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'rgba(61,130,246,0.5)';
            e.target.style.boxShadow = '0 0 0 3px rgba(61,130,246,0.1)';
          }}
          onBlur={e => {
            e.target.style.borderColor = 'rgba(255,255,255,0.08)';
            e.target.style.boxShadow = 'none';
          }}
        />
      </div>

      {/* Watchlist quick-select */}
      <div style={{ display: 'flex', gap: 6, flex: 1, overflowX: 'auto' }}>
        {WATCHLIST.map(s => (
          <motion.button
            key={s}
            onClick={() => onSymbolChange(s)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              border: `1px solid ${s === symbol ? 'rgba(61,130,246,0.5)' : 'rgba(255,255,255,0.07)'}`,
              background: s === symbol ? 'rgba(61,130,246,0.15)' : 'transparent',
              color: s === symbol ? '#60a5fa' : 'var(--text-secondary)',
              fontSize: 11,
              fontWeight: 600,
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
            }}
          >
            {s}
          </motion.button>
        ))}
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        <div style={{
          padding: '4px 10px',
          borderRadius: 6,
          background: 'rgba(255,214,0,0.1)',
          border: '1px solid rgba(255,214,0,0.2)',
          fontSize: 11, fontWeight: 700,
          color: '#ffd600',
        }}>
          📄 PAPER TRADING
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: 34, height: 34,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Bell size={15} />
        </motion.button>
        <div style={{
          width: 32, height: 32,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #3d82f6, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 0 12px rgba(61,130,246,0.35)',
        }}>
          <User size={14} color="#fff" />
        </div>
      </div>
    </motion.header>
  );
};

/** Collapsible Sidebar */
const Sidebar: React.FC<{
  collapsed: boolean;
  activeNav: string;
  onNavChange: (id: string) => void;
  portfolioValue: number;
  portfolioPnl: number;
}> = ({ collapsed, activeNav, onNavChange, portfolioValue, portfolioPnl }) => {
  const isUp = portfolioPnl >= 0;

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={collapsed ? 'collapsed' : 'expanded'}
      style={{
        gridArea: 'sidebar',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(7,11,24,0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
        zIndex: 40,
      }}
    >
      {/* Nav items */}
      <nav style={{ flex: 1, padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV_ITEMS.map(item => {
          const isActive = activeNav === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onNavChange(item.id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 10px',
                borderRadius: 10,
                border: 'none',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(61,130,246,0.2), rgba(139,92,246,0.1))'
                  : 'transparent',
                boxShadow: isActive ? '0 0 0 1px rgba(61,130,246,0.25)' : 'none',
                color: isActive ? '#60a5fa' : 'var(--text-tertiary)',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
                position: 'relative',
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              <span style={{
                flexShrink: 0,
                color: isActive ? '#60a5fa' : 'var(--text-tertiary)',
              }}>
                {item.icon}
              </span>
              <motion.span
                variants={navLabelVariants}
                animate={collapsed ? 'collapsed' : 'expanded'}
                style={{
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                {item.label}
              </motion.span>
              {item.badge && !collapsed && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    marginLeft: 'auto',
                    background: 'var(--accent-blue)',
                    color: '#fff',
                    fontSize: 10, fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 99,
                    minWidth: 18,
                    textAlign: 'center',
                  }}
                >
                  {item.badge}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Portfolio mini-card */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.15 } }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              margin: '8px',
              padding: '14px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: 6 }}>
              Portfolio
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 17, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
              ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div style={{
              fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-mono)',
              color: isUp ? 'var(--signal-buy)' : 'var(--signal-sell)',
              marginTop: 2,
            }}>
              {isUp ? '▲' : '▼'} {isUp ? '+' : ''}${Math.abs(portfolioPnl).toFixed(2)} ({isUp ? '+' : ''}{((portfolioPnl / (portfolioValue - portfolioPnl)) * 100).toFixed(1)}%)
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
};

// ── Main Layout Component ────────────────────────────────────
const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  chartPanel,
  orderBookPanel,
  tradePanel,
  portfolioPanel,
  activeSymbol = 'AAPL',
  onSymbolChange,
}) => {
  const [collapsed,   setCollapsed]   = useState(false);
  const [activeNav,   setActiveNav]   = useState('dashboard');
  const [symbol,      setSymbol]      = useState(activeSymbol);

  const handleSymbolChange = (s: string) => {
    setSymbol(s);
    onSymbolChange?.(s);
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateAreas: `
          "sidebar navbar  navbar"
          "sidebar content content"
        `,
        gridTemplateColumns: `${collapsed ? '64px' : '220px'} 1fr`,
        gridTemplateRows: 'var(--navbar-height) 1fr',
        height: '100dvh',
        width: '100vw',
        background: 'var(--bg-void)',
        transition: 'grid-template-columns 0.3s cubic-bezier(0.16,1,0.3,1)',
        overflow: 'hidden',
      }}
    >
      {/* ── Navbar ─── */}
      <Navbar symbol={symbol} onSymbolChange={handleSymbolChange} />

      {/* ── Sidebar ── */}
      <Sidebar
        collapsed={collapsed}
        activeNav={activeNav}
        onNavChange={setActiveNav}
        portfolioValue={11240.50}
        portfolioPnl={1240.50}
      />

      {/* ── Sidebar toggle ── */}
      <motion.button
        onClick={() => setCollapsed(c => !c)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          position: 'fixed',
          left: collapsed ? 48 : 204,
          top: 'calc(var(--navbar-height) + 16px)',
          zIndex: 60,
          width: 24, height: 24,
          borderRadius: '50%',
          background: 'var(--bg-elevated)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'left 0.3s cubic-bezier(0.16,1,0.3,1)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
      </motion.button>

      {/* ── Main Content Grid ── */}
      <main
        style={{
          gridArea: 'content',
          padding: 16,
          display: 'grid',
          gridTemplateAreas: `
            "chart      chart     orderbook"
            "chart      chart     trade    "
            "portfolio  portfolio portfolio"
          `,
          gridTemplateColumns: '1fr 1fr 340px',
          gridTemplateRows: '1fr 1fr auto',
          gap: 12,
          overflow: 'auto',
          minHeight: 0,
        }}
      >
        {/* Chart Panel */}
        <GlassPanel delay={0.05} style={{ gridArea: 'chart', minHeight: 400 }} label="Live Chart">
          {chartPanel ?? <PlaceholderChart />}
        </GlassPanel>

        {/* Order Book Panel */}
        <GlassPanel delay={0.1} style={{ gridArea: 'orderbook', minHeight: 200 }} label="Order Book">
          {orderBookPanel ?? <PlaceholderOrderBook />}
        </GlassPanel>

        {/* Trade Entry Panel */}
        <GlassPanel delay={0.15} style={{ gridArea: 'trade' }} label="Trade Entry">
          {tradePanel ?? <PlaceholderTradeEntry />}
        </GlassPanel>

        {/* Portfolio Panel */}
        <GlassPanel delay={0.2} style={{ gridArea: 'portfolio' }} label="Portfolio">
          {portfolioPanel ?? <PlaceholderPortfolio />}
        </GlassPanel>
      </main>
    </div>
  );
};

// ── Placeholder Panels (shown when no slot content provided) ──
const PlaceholderChart = () => (
  <div style={{ padding: '40px 20px 20px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
    <div className="skeleton" style={{ height: 28, width: 180 }} />
    <div className="skeleton" style={{ flex: 1, minHeight: 260 }} />
    <div style={{ display: 'flex', gap: 8 }}>
      {['RSI','MACD','BB','EMA','VOL'].map(l => (
        <div className="skeleton" key={l} style={{ height: 32, width: 56 }} />
      ))}
    </div>
  </div>
);

const PlaceholderOrderBook = () => (
  <div style={{ padding: '40px 16px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} style={{ display: 'flex', gap: 8 }}>
        <div className="skeleton" style={{ height: 18, flex: 1 }} />
        <div className="skeleton" style={{ height: 18, flex: 1 }} />
      </div>
    ))}
  </div>
);

const PlaceholderTradeEntry = () => (
  <div style={{ padding: '40px 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div className="skeleton" style={{ height: 40, width: '100%' }} />
    <div className="skeleton" style={{ height: 52, width: '100%' }} />
    <div className="skeleton" style={{ height: 52, width: '100%' }} />
    <div className="skeleton" style={{ height: 48, width: '100%' }} />
  </div>
);

const PlaceholderPortfolio = () => (
  <div style={{ padding: '40px 16px 16px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
    {Array.from({ length: 4 }).map((_, i) => (
      <div className="skeleton" key={i} style={{ height: 72, flex: '1 0 120px' }} />
    ))}
  </div>
);

export default DashboardLayout;
