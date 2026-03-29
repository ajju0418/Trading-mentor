/**
 * OrderEntryPanel.tsx
 * ─────────────────────────────────────────────────────────────
 * Premium Order Entry component for TradeMentor paper trading.
 * 
 * Features:
 *  - Buy / Sell tab toggle with animated indicator
 *  - Order types: Market · Limit · Stop
 *  - Floating label inputs with premium focus states
 *  - Real-time validation with smooth error feedback
 *  - Tactile micro-interactions on every element
 *  - Risk/Reward calculator built-in
 *  - "Follow AI Signal" quick-fill
 *  - Glassmorphism surface with direction-aware glow
 */

import React, { useState, useCallback, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Zap, AlertTriangle,
  Info, ChevronDown, Target, ShieldCheck,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────
type OrderSide = 'buy' | 'sell';
type OrderType = 'market' | 'limit' | 'stop';

interface OrderFormState {
  side:       OrderSide;
  type:       OrderType;
  symbol:     string;
  quantity:   string;
  limitPrice: string;
  stopPrice:  string;
  takeProfit: string;
  stopLoss:   string;
}

interface FieldError {
  quantity?:   string;
  limitPrice?: string;
  stopPrice?:  string;
  takeProfit?: string;
  stopLoss?:   string;
}

interface OrderEntryPanelProps {
  symbol?:          string;
  currentPrice?:    number;
  availableCapital?: number;
  aiSignal?: {
    side:        OrderSide;
    entry:       number;
    target:      number;
    stopLoss:    number;
    confidence:  number;
  } | null;
  onSubmit?: (order: OrderFormState) => void;
}

// ── Helpers ───────────────────────────────────────────────────
const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const isPositiveNum = (s: string) => s !== '' && !isNaN(Number(s)) && Number(s) > 0;

// ── Floating Label Input ──────────────────────────────────────
interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label:   string;
  error?:  string;
  prefix?: string;
  suffix?: string;
  hint?:   string;
}

const FloatingInput: React.FC<FloatingInputProps> = ({
  label, error, prefix, suffix, hint, value, onChange, ...rest
}) => {
  const [focused,   setFocused]   = useState(false);
  const id = useId();
  const hasValue  = String(value ?? '').length > 0;
  const isLifted  = focused || hasValue;

  return (
    <div style={{ position: 'relative', marginBottom: error ? 4 : 0 }}>
      <div
        style={{
          position: 'relative',
          borderRadius: 10,
          border: `1.5px solid ${
            error   ? 'rgba(255,61,87,0.55)' :
            focused ? 'rgba(61,130,246,0.65)' :
                      'rgba(255,255,255,0.09)'
          }`,
          background: focused
            ? 'rgba(61,130,246,0.05)'
            : 'rgba(255,255,255,0.03)',
          boxShadow: error
            ? '0 0 0 3px rgba(255,61,87,0.08)'
            : focused
              ? '0 0 0 3px rgba(61,130,246,0.12)'
              : 'none',
          transition: 'border-color 0.2s ease, background 0.2s ease, box-shadow 0.25s ease',
          overflow: 'hidden',
        }}
      >
        {/* Floating label */}
        <motion.label
          htmlFor={id}
          animate={{
            y:        isLifted ? -10 : 0,
            scale:    isLifted ? 0.78 : 1,
            color:    error   ? 'rgba(255,61,87,0.9)' :
                      focused ? '#60a5fa' :
                                'rgba(148,163,184,0.7)',
          }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            left:     prefix ? 34 : 14,
            top:      '50%',
            transformOrigin: 'left center',
            fontSize: 13,
            fontWeight: 500,
            pointerEvents: 'none',
            zIndex: 2,
            transform: 'translateY(-50%)',
            letterSpacing: '0.01em',
          }}
        >
          {label}
        </motion.label>

        {/* Prefix */}
        {prefix && (
          <span style={{
            position: 'absolute', left: 13, top: '50%',
            transform: 'translateY(-50%)',
            fontFamily: 'var(--font-mono)',
            fontSize: 13, fontWeight: 600,
            color: focused ? '#60a5fa' : 'var(--text-tertiary)',
            transition: 'color 0.2s',
            pointerEvents: 'none',
            zIndex: 2,
            marginTop: isLifted ? 5 : 0,
          }}>
            {prefix}
          </span>
        )}

        <input
          id={id}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
          style={{
            width: '100%',
            paddingTop:    isLifted ? 20 : 14,
            paddingBottom: isLifted ? 6  : 14,
            paddingLeft:   prefix ? 30 : 14,
            paddingRight:  suffix ? 44 : 14,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: 14,
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
            letterSpacing: '0.02em',
            transition: 'padding 0.18s ease',
            ...rest.style,
          }}
        />

        {/* Suffix */}
        {suffix && (
          <span style={{
            position: 'absolute', right: 12, top: '50%',
            transform: 'translateY(-50%)',
            fontSize: 11, fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--text-tertiary)',
            pointerEvents: 'none',
          }}>
            {suffix}
          </span>
        )}

        {/* Bottom focus bar */}
        <motion.div
          animate={{ scaleX: focused ? 1 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            height: 2,
            background: error
              ? 'linear-gradient(90deg, #ff3d57, #ff6b7a)'
              : 'linear-gradient(90deg, #3d82f6, #8b5cf6)',
            transformOrigin: 'left',
            borderRadius: '0 0 10px 10px',
          }}
        />
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0,  height: 'auto' }}
            exit={{    opacity: 0, y: -4, height: 0 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '4px 4px 0',
            }}
          >
            <AlertTriangle size={11} color="var(--signal-sell)" />
            <span style={{ fontSize: 11, color: 'var(--signal-sell)', fontWeight: 500 }}>
              {error}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint */}
      {hint && !error && (
        <div style={{
          fontSize: 11, color: 'var(--text-tertiary)',
          padding: '3px 4px 0',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Info size={10} />
          {hint}
        </div>
      )}
    </div>
  );
};

// ── Order Type Selector ───────────────────────────────────────
const OrderTypeSelector: React.FC<{
  value: OrderType;
  onChange: (t: OrderType) => void;
}> = ({ value, onChange }) => {
  const types: { id: OrderType; label: string; desc: string }[] = [
    { id: 'market', label: 'Market', desc: 'Execute at current price' },
    { id: 'limit',  label: 'Limit',  desc: 'Execute at your price or better' },
    { id: 'stop',   label: 'Stop',   desc: 'Trigger when price hits level' },
  ];

  return (
    <div style={{
      display: 'flex',
      background: 'rgba(255,255,255,0.04)',
      borderRadius: 10,
      padding: 3,
      border: '1px solid rgba(255,255,255,0.07)',
      gap: 2,
    }}>
      {types.map(t => (
        <motion.button
          key={t.id}
          onClick={() => onChange(t.id)}
          whileTap={{ scale: 0.96 }}
          title={t.desc}
          style={{
            flex: 1,
            padding: '7px 6px',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            fontSize: 12, fontWeight: 600,
            background: value === t.id
              ? 'rgba(255,255,255,0.09)'
              : 'transparent',
            color: value === t.id
              ? 'var(--text-primary)'
              : 'var(--text-tertiary)',
            boxShadow: value === t.id
              ? '0 1px 4px rgba(0,0,0,0.3), 0 1px 0 rgba(255,255,255,0.06) inset'
              : 'none',
            transition: 'background 0.15s, color 0.15s, box-shadow 0.15s',
          }}
        >
          {t.label}
        </motion.button>
      ))}
    </div>
  );
};

// ── Risk / Reward Preview ─────────────────────────────────────
const RiskRewardPreview: React.FC<{
  entry: number; target: number; stop: number; qty: number; side: OrderSide;
}> = ({ entry, target, stop, qty, side }) => {
  if (!entry || !target || !stop || !qty) return null;

  const risk   = Math.abs(entry - stop)   * qty;
  const reward = Math.abs(target - entry) * qty;
  const rr     = risk > 0 ? reward / risk : 0;
  const isGood = rr >= 1.5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        padding: '10px 12px',
        borderRadius: 10,
        background: isGood ? 'rgba(0,230,118,0.06)' : 'rgba(255,214,0,0.06)',
        border: `1px solid ${isGood ? 'rgba(0,230,118,0.2)' : 'rgba(255,214,0,0.2)'}`,
        display: 'flex', gap: 16,
      }}
    >
      {[
        { label: 'Risk',    value: `$${fmt(risk)}`,    color: 'var(--signal-sell)' },
        { label: 'Reward',  value: `$${fmt(reward)}`,  color: 'var(--signal-buy)' },
        { label: 'R:R',     value: `${rr.toFixed(2)}x`, color: isGood ? 'var(--signal-buy)' : 'var(--signal-hold)' },
      ].map(({ label, value, color }) => (
        <div key={label} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: 3 }}>
            {label}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13, color }}>
            {value}
          </div>
        </div>
      ))}
    </motion.div>
  );
};

// ── Main Component ─────────────────────────────────────────────
const OrderEntryPanel: React.FC<OrderEntryPanelProps> = ({
  symbol          = 'AAPL',
  currentPrice    = 185.50,
  availableCapital = 10000,
  aiSignal        = null,
  onSubmit,
}) => {
  const [form, setForm] = useState<OrderFormState>({
    side:       'buy',
    type:       'market',
    symbol,
    quantity:   '',
    limitPrice: '',
    stopPrice:  '',
    takeProfit: '',
    stopLoss:   '',
  });

  const [errors,    setErrors]    = useState<FieldError>({});
  const [submitted, setSubmitted] = useState(false);

  const isBuy   = form.side === 'buy';
  const isLimit = form.type === 'limit';
  const isStop  = form.type === 'stop';

  // Estimated cost
  const execPrice = isLimit && form.limitPrice
    ? Number(form.limitPrice)
    : isStop && form.stopPrice
      ? Number(form.stopPrice)
      : currentPrice;

  const estimatedCost = isPositiveNum(form.quantity)
    ? Number(form.quantity) * execPrice
    : 0;

  const maxQty = execPrice > 0
    ? Math.floor(availableCapital / execPrice)
    : 0;

  const capitalPct = availableCapital > 0
    ? (estimatedCost / availableCapital) * 100
    : 0;

  const validate = useCallback((): boolean => {
    const e: FieldError = {};
    if (!isPositiveNum(form.quantity)) {
      e.quantity = 'Enter a valid quantity greater than 0';
    } else if (Number(form.quantity) > maxQty) {
      e.quantity = `Max ${maxQty} shares with available capital`;
    }
    if (isLimit && !isPositiveNum(form.limitPrice)) {
      e.limitPrice = 'Limit price required';
    }
    if (isStop && !isPositiveNum(form.stopPrice)) {
      e.stopPrice = 'Stop price required';
    }
    if (form.takeProfit && !isPositiveNum(form.takeProfit)) {
      e.takeProfit = 'Invalid take profit price';
    }
    if (form.stopLoss && !isPositiveNum(form.stopLoss)) {
      e.stopLoss = 'Invalid stop loss price';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form, isLimit, isStop, maxQty]);

  const handleSubmit = () => {
    if (!validate()) return;
    setSubmitted(true);
    onSubmit?.(form);
    setTimeout(() => {
      setSubmitted(false);
      setForm(f => ({ ...f, quantity: '', limitPrice: '', stopPrice: '', takeProfit: '', stopLoss: '' }));
    }, 2000);
  };

  const fillAiSignal = () => {
    if (!aiSignal) return;
    setForm(f => ({
      ...f,
      side:       aiSignal.side,
      type:       'limit',
      quantity:   String(Math.floor(availableCapital * 0.1 / aiSignal.entry)),
      limitPrice: String(aiSignal.entry),
      takeProfit: String(aiSignal.target),
      stopLoss:   String(aiSignal.stopLoss),
    }));
  };

  const set = (field: keyof OrderFormState) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <div
      style={{
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        height: '100%',
      }}
    >
      {/* ── Buy / Sell Toggle ── */}
      <div style={{
        display: 'flex',
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 12,
        padding: 3,
        border: '1px solid rgba(255,255,255,0.07)',
        position: 'relative',
      }}>
        {/* Sliding background pill */}
        <motion.div
          animate={{ x: isBuy ? 0 : '100%' }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{
            position: 'absolute',
            left: 3, top: 3,
            width: 'calc(50% - 3px)',
            bottom: 3,
            borderRadius: 9,
            background: isBuy
              ? 'linear-gradient(135deg, rgba(0,230,118,0.25), rgba(0,230,118,0.1))'
              : 'linear-gradient(135deg, rgba(255,61,87,0.25), rgba(255,61,87,0.1))',
            border: `1px solid ${isBuy ? 'rgba(0,230,118,0.35)' : 'rgba(255,61,87,0.35)'}`,
            boxShadow: isBuy
              ? '0 2px 12px rgba(0,230,118,0.15)'
              : '0 2px 12px rgba(255,61,87,0.15)',
          }}
        />
        {(['buy', 'sell'] as OrderSide[]).map(side => (
          <motion.button
            key={side}
            onClick={() => setForm(f => ({ ...f, side }))}
            whileTap={{ scale: 0.97 }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: 9,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              color: side === form.side
                ? side === 'buy' ? 'var(--signal-buy)' : 'var(--signal-sell)'
                : 'var(--text-tertiary)',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.04em',
              position: 'relative', zIndex: 1,
              transition: 'color 0.2s',
            }}
          >
            {side === 'buy'
              ? <TrendingUp  size={14} />
              : <TrendingDown size={14} />
            }
            {side.toUpperCase()}
          </motion.button>
        ))}
      </div>

      {/* ── Order Type ── */}
      <OrderTypeSelector
        value={form.type}
        onChange={type => setForm(f => ({ ...f, type }))}
      />

      {/* ── AI Signal Quick Fill ── */}
      {aiSignal && (
        <motion.button
          onClick={fillAiSignal}
          whileHover={{ scale: 1.01, boxShadow: '0 4px 20px rgba(139,92,246,0.25)' }}
          whileTap={{ scale: 0.98 }}
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            background: 'rgba(139,92,246,0.12)',
            border: '1px solid rgba(139,92,246,0.3)',
            color: '#a78bfa',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 12, fontWeight: 600,
          }}
        >
          <Zap size={13} />
          <span>Auto-fill AI Signal</span>
          <span style={{
            marginLeft: 'auto',
            background: 'rgba(139,92,246,0.3)',
            padding: '2px 8px', borderRadius: 99,
            fontSize: 10, fontWeight: 700,
          }}>
            {aiSignal.confidence}% conf
          </span>
        </motion.button>
      )}

      {/* ── Form Fields ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Quantity */}
        <FloatingInput
          label="Quantity"
          type="number"
          min="0"
          value={form.quantity}
          onChange={set('quantity')}
          error={errors.quantity}
          hint={`Max ${maxQty} shares · ${fmt(capitalPct, 1)}% of capital`}
          suffix="QTY"
        />

        {/* Limit Price */}
        <AnimatePresence>
          {isLimit && (
            <motion.div
              key="limit-price"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{    opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <FloatingInput
                label="Limit Price"
                type="number"
                step="0.01"
                value={form.limitPrice}
                onChange={set('limitPrice')}
                error={errors.limitPrice}
                prefix="$"
                hint={`Market: $${fmt(currentPrice)}`}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stop Price */}
        <AnimatePresence>
          {isStop && (
            <motion.div
              key="stop-price"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{    opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <FloatingInput
                label="Stop Trigger Price"
                type="number"
                step="0.01"
                value={form.stopPrice}
                onChange={set('stopPrice')}
                error={errors.stopPrice}
                prefix="$"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Take Profit + Stop Loss */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <FloatingInput
            label="Take Profit"
            type="number"
            step="0.01"
            value={form.takeProfit}
            onChange={set('takeProfit')}
            error={errors.takeProfit}
            prefix="$"
          />
          <FloatingInput
            label="Stop Loss"
            type="number"
            step="0.01"
            value={form.stopLoss}
            onChange={set('stopLoss')}
            error={errors.stopLoss}
            prefix="$"
          />
        </div>
      </div>

      {/* ── Risk / Reward ── */}
      <RiskRewardPreview
        entry={execPrice}
        target={Number(form.takeProfit)}
        stop={Number(form.stopLoss)}
        qty={Number(form.quantity)}
        side={form.side}
      />

      {/* ── Cost Summary ── */}
      {estimatedCost > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 12px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 500 }}>
            Est. Cost
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13, fontWeight: 700,
            color: capitalPct > 80 ? 'var(--signal-sell)' : 'var(--text-primary)',
          }}>
            ${fmt(estimatedCost)}
          </span>
        </motion.div>
      )}

      {/* ── Submit Button ── */}
      <motion.button
        onClick={handleSubmit}
        disabled={submitted}
        whileHover={!submitted ? {
          scale: 1.01,
          boxShadow: isBuy
            ? '0 6px 24px rgba(0,230,118,0.3)'
            : '0 6px 24px rgba(255,61,87,0.3)',
        } : {}}
        whileTap={!submitted ? { scale: 0.98 } : {}}
        style={{
          padding: '13px',
          borderRadius: 11,
          border: 'none',
          cursor: submitted ? 'default' : 'pointer',
          background: submitted
            ? 'rgba(255,255,255,0.08)'
            : isBuy
              ? 'linear-gradient(135deg, #00c853, #00e676)'
              : 'linear-gradient(135deg, #e53935, #ff3d57)',
          color: submitted ? 'var(--text-secondary)' : 'white',
          fontWeight: 800,
          fontSize: 14,
          letterSpacing: '0.04em',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          boxShadow: submitted ? 'none' : isBuy
            ? '0 4px 16px rgba(0,230,118,0.2), 0 1px 0 rgba(255,255,255,0.2) inset'
            : '0 4px 16px rgba(255,61,87,0.2), 0 1px 0 rgba(255,255,255,0.2) inset',
          transition: 'background 0.2s, box-shadow 0.2s, color 0.2s',
        }}
      >
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.span
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{    opacity: 0, scale: 0.8 }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <ShieldCheck size={16} />
              Order Placed (Paper)
            </motion.span>
          ) : (
            <motion.span
              key="action"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{    opacity: 0, scale: 0.8 }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {isBuy ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              Place {form.type.charAt(0).toUpperCase() + form.type.slice(1)}{' '}
              {isBuy ? 'Buy' : 'Sell'} Order
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* ── Disclaimer ── */}
      <p style={{
        fontSize: 10, color: 'var(--text-muted)', textAlign: 'center',
        lineHeight: 1.5,
      }}>
        📄 Paper trading only — no real money involved
      </p>
    </div>
  );
};

export default OrderEntryPanel;
