/**
 * TickerCard.tsx
 * ─────────────────────────────────────────────────────────────
 * Premium live price card consuming useLivePrice.
 * - useDeferredValue keeps rapid ticks from stalling the UI
 * - Color transition: green flash on up, red flash on down
 * - JetBrains Mono typography for all numeric data
 * - Animated bid/ask spread bar, volume bar, OHLC grid
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Wifi, WifiOff } from 'lucide-react';
import { useLivePrice, PriceDirection } from '../../hooks/useLivePrice';

// ── Types ────────────────────────────────────────────────────
interface TickerCardProps {
  symbol:      string;
  intervalMs?: number;
  wsUrl?:      string;
  /** Whether to show expanded OHLC + volume section */
  expanded?:   boolean;
  onClick?:    (symbol: string) => void;
}

// ── Helpers ──────────────────────────────────────────────────
const fmt = (n: number, decimals = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const fmtVol = (v: number) => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000)     return `${(v / 1_000).toFixed(1)}K`;
  return v.toString();
};

const DIRECTION_COLORS: Record<PriceDirection, { fg: string; bg: string; border: string }> = {
  up:      { fg: 'var(--signal-buy)',  bg: 'var(--signal-buy-muted)',  border: 'var(--signal-buy-border)'  },
  down:    { fg: 'var(--signal-sell)', bg: 'var(--signal-sell-muted)', border: 'var(--signal-sell-border)' },
  neutral: { fg: 'var(--text-secondary)', bg: 'transparent', border: 'transparent' },
};

// ── Flash overlay hook ────────────────────────────────────────
function useFlash(direction: PriceDirection) {
  const [flash, setFlash] = useState<PriceDirection | null>(null);
  const prevDir = useRef(direction);

  useEffect(() => {
    if (direction === 'neutral' || direction === prevDir.current) return;
    prevDir.current = direction;
    setFlash(direction);
    const t = setTimeout(() => setFlash(null), 500);
    return () => clearTimeout(t);
  }, [direction]);

  return flash;
}

// ── Sub: OHLC Row ─────────────────────────────────────────────
const OHLCRow: React.FC<{ label: string; value: number; color?: string }> = ({
  label, value, color,
}) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
      {label}
    </span>
    <span style={{
      fontFamily: 'var(--font-mono)',
      fontSize: 12,
      fontWeight: 600,
      color: color ?? 'var(--text-primary)',
    }}>
      {fmt(value)}
    </span>
  </div>
);

// ── Sub: Spread bar ───────────────────────────────────────────
const SpreadBar: React.FC<{ bid: number; ask: number; current: number }> = ({
  bid, ask, current,
}) => {
  const range = ask - bid;
  const pct   = range > 0 ? ((current - bid) / range) * 100 : 50;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 10, color: 'var(--signal-buy)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
          BID {fmt(bid)}
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 600, letterSpacing: '0.06em' }}>
          SPREAD
        </span>
        <span style={{ fontSize: 10, color: 'var(--signal-sell)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
          ASK {fmt(ask)}
        </span>
      </div>
      <div style={{
        height: 4,
        borderRadius: 99,
        background: 'linear-gradient(90deg, rgba(0,230,118,0.3) 0%, rgba(255,61,87,0.3) 100%)',
        position: 'relative',
        overflow: 'visible',
      }}>
        <motion.div
          animate={{ left: `${Math.min(Math.max(pct, 3), 97)}%` }}
          transition={{ duration: 0.2, ease: 'linear' }}
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 8, height: 8,
            borderRadius: '50%',
            background: '#fff',
            boxShadow: '0 0 6px rgba(255,255,255,0.6)',
          }}
        />
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────
const TickerCard: React.FC<TickerCardProps> = ({
  symbol,
  intervalMs = 800,
  wsUrl,
  expanded = false,
  onClick,
}) => {
  const data  = useLivePrice({ symbol, intervalMs, wsUrl });
  const flash = useFlash(data.direction);
  const colors = DIRECTION_COLORS[data.direction];

  // Decimals: crypto uses more precision
  const isCrypto = symbol.includes('USD') || symbol.includes('BTC') || symbol.includes('ETH');
  const decimals  = data.price > 1000 ? 2 : data.price > 100 ? 2 : data.price > 1 ? 4 : 6;

  return (
    <motion.div
      layout
      onClick={() => onClick?.(symbol)}
      whileHover={{ y: -2, boxShadow: `var(--shadow-lg), 0 0 0 1px ${colors.border}` }}
      whileTap={{ scale: 0.985 }}
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${data.direction !== 'neutral' ? colors.border : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 'var(--radius-xl)',
        padding: expanded ? '18px' : '14px 16px',
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 0.3s',
        userSelect: 'none',
        minWidth: 180,
      }}
    >
      {/* ── Price flash overlay ── */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key={flash}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.08 }}
            style={{
              position: 'absolute', inset: 0,
              background: flash === 'up'
                ? 'rgba(0,230,118,0.08)'
                : 'rgba(255,61,87,0.08)',
              borderRadius: 'inherit',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Ambient glow ── */}
      {data.direction !== 'neutral' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: -20, right: -20,
            width: 80, height: 80,
            borderRadius: '50%',
            background: data.direction === 'up'
              ? 'rgba(0,230,118,0.08)'
              : 'rgba(255,61,87,0.08)',
            filter: 'blur(20px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ── Header row ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, position: 'relative', zIndex: 2 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 13, fontWeight: 700,
              color: 'var(--text-primary)',
              letterSpacing: '0.02em',
            }}>
              {symbol}
            </span>
            {/* Connection dot */}
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: data.isConnected ? 'var(--signal-buy)' : 'var(--signal-sell)',
                display: 'inline-block',
                boxShadow: data.isConnected
                  ? '0 0 6px rgba(0,230,118,0.6)'
                  : '0 0 6px rgba(255,61,87,0.6)',
              }}
            />
          </div>
          {isCrypto && (
            <span style={{ fontSize: 10, color: 'var(--text-tertiary)', letterSpacing: '0.05em' }}>
              CRYPTO
            </span>
          )}
        </div>

        {/* Direction icon */}
        <div style={{
          padding: '4px 8px',
          borderRadius: 7,
          background: colors.bg,
          border: `1px solid ${colors.border}`,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          {data.direction === 'up'   && <TrendingUp  size={11} color="var(--signal-buy)"  />}
          {data.direction === 'down' && <TrendingDown size={11} color="var(--signal-sell)" />}
          {data.direction === 'neutral' && <Minus    size={11} color="var(--text-tertiary)" />}
          <span style={{
            fontSize: 11, fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            color: colors.fg,
            letterSpacing: '0.03em',
          }}>
            {data.changePct >= 0 ? '+' : ''}{data.changePct.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* ── Price ── */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={Math.round(data.price * 100)}
          initial={{ y: data.direction === 'up' ? 6 : -6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 800,
            fontSize: expanded ? 28 : 22,
            letterSpacing: '-0.03em',
            color: colors.fg,
            lineHeight: 1,
            marginBottom: 6,
            position: 'relative',
            zIndex: 2,
          }}
        >
          {isCrypto && data.price > 1000
            ? `$${fmt(data.price, 2)}`
            : `$${fmt(data.price, decimals)}`
          }
        </motion.div>
      </AnimatePresence>

      {/* ── Change row ── */}
      <div style={{
        fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500,
        color: 'var(--text-tertiary)',
        marginBottom: expanded ? 14 : 0,
        position: 'relative', zIndex: 2,
      }}>
        {data.change >= 0 ? '+' : ''}${Math.abs(data.change).toFixed(2)} today
        &nbsp;·&nbsp;
        Vol {fmtVol(data.volume)}
      </div>

      {/* ── Expanded section ── */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          {/* OHLC */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: '6px 16px',
            padding: '12px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.05)',
            marginBottom: 12,
          }}>
            <OHLCRow label="Open"  value={data.open}  />
            <OHLCRow label="High"  value={data.high}  color="var(--signal-buy)"  />
            <OHLCRow label="Low"   value={data.low}   color="var(--signal-sell)" />
            <OHLCRow label="Prev"  value={data.prevPrice} />
          </div>

          {/* Spread bar */}
          <SpreadBar bid={data.bid} ask={data.ask} current={data.price} />
        </motion.div>
      )}

      {/* Connection status icon (small, bottom-right) */}
      <div style={{
        position: 'absolute', bottom: 10, right: 12,
        color: 'var(--text-muted)',
        opacity: 0.4,
      }}>
        {data.isConnected
          ? <Wifi size={10} />
          : <WifiOff size={10} />
        }
      </div>
    </motion.div>
  );
};

export default TickerCard;
