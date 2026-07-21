# 🎨 UI/UX Design Specification — TradeMentor

> Goal: Create a visually stunning, modern, dark-themed trading education platform
> Inspired by: Bloomberg Terminal aesthetic + modern SaaS dark dashboards

---

## 🖼️ Screen Designs

### 1. 🏠 Dashboard (Main Screen)
```
┌─────────────────────────────────────────────────────────────┐
│  🔷 TradeMentor          [Search symbol...]    👤 Student   │
├──────────────┬──────────────────────────────────────────────┤
│  SIDEBAR     │  MAIN CONTENT AREA                           │
│              │                                               │
│ 📊 Dashboard │  ┌─────────┬─────────┬─────────┬──────────┐ │
│ 🔍 Analyze   │  │ AAPL    │ BTC-USD │  TSLA   │  ETH-USD │ │
│ 🎮 Simulate  │  │ $185.20 │$43,500  │ $248.10 │ $2,340   │ │
│ ⏮ Backtest  │  │ 🟢+2.3% │🔴-1.2%  │ 🟢+4.1% │ 🟢+0.8%  │ │
│ 📚 Learn     │  └─────────┴─────────┴─────────┴──────────┘ │
│ ⚙️ Settings  │                                               │
│              │  [CANDLESTICK CHART — AAPL — 1D]             │
│  Portfolio   │  ┌───────────────────────────────────────┐   │
│  $11,240     │  │  📈 Interactive Chart with overlays   │   │
│  🟢 +$1,240  │  │     EMA 20 (blue), EMA 50 (orange)    │   │
│              │  │     Bollinger Bands (purple)           │   │
│  AI Signal   │  │     🟢 BUY markers  🔴 SELL markers   │   │
│  ┌─────────┐ │  └───────────────────────────────────────┘   │
│  │ 🟢 BUY  │ │                                               │
│  │ 78% conf│ │  RSI: [████░░░░] 42    MACD: 🟢 Bullish     │
│  └─────────┘ │  Volume: ██████████ Above avg               │
└──────────────┴──────────────────────────────────────────────┘
```

### 2. 🔍 Analyze Screen
```
┌─────────────────────────────────────────────────────────────┐
│  Symbol: [AAPL ▼]  Period: [1Y ▼]  Interval: [1D ▼]        │
│                                              [Analyze Now]  │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │           FULL SCREEN CANDLESTICK CHART             │    │
│  │              with all indicator overlays            │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  INDICATORS PANEL                                            │
│  ┌─────────┬─────────┬─────────┬─────────┬─────────────┐   │
│  │RSI: 42  │MACD: +ve│BB: Mid  │ATR: 2.3 │ADX: Strong  │   │
│  │🟡 Neutral│🟢 Bull  │🟡 Wait  │📊 Low V │🟢 Trending  │   │
│  └─────────┴─────────┴─────────┴─────────┴─────────────┘   │
│                                                              │
│  AI PREDICTION                    PATTERNS DETECTED         │
│  ┌───────────────────┐            ┌─────────────────────┐   │
│  │ 🧬 LSTM:  BUY 82% │            │ Cup & Handle ✓      │   │
│  │ 🌲 XGB:   BUY 75% │            │ Bullish Engulfing ✓ │   │
│  │ 📅 Prophet: HOLD  │            │ Golden Cross ✓      │   │
│  │ 🎯 FINAL: BUY 78% │            └─────────────────────┘   │
│  │ Entry: $185.50    │                                       │
│  │ Target: $195.00   │                                       │
│  │ Stop: $181.00     │                                       │
│  └───────────────────┘                                       │
└─────────────────────────────────────────────────────────────┘
```

### 3. 🎮 Paper Trading Simulator
```
┌─────────────────────────────────────────────────────────────┐
│  💼 PORTFOLIO: $11,240.50  🟢 +$1,240.50 (+12.4%)          │
├──────────────────────┬──────────────────────────────────────┤
│  PLACE TRADE         │  OPEN POSITIONS                      │
│  Symbol: [AAPL     ] │  ┌─────┬────────┬──────┬──────────┐ │
│  Action: [BUY ▼   ] │  │AAPL │ 5 qty  │+$230 │[Close]   │ │
│  Qty:    [10      ] │  │TSLA │ 2 qty  │-$45  │[Close]   │ │
│  [Place Trade]       │  └─────┴────────┴──────┴──────────┘ │
│                      │                                      │
│  AI Recommends:      │  TRADE HISTORY                       │
│  🟢 BUY $185.50      │  ┌─────────────────────────────────┐ │
│  Target: $195.00     │  │ 10 AAPL BUY  → SOLD +$245 ✅   │ │
│  Risk/Reward: 2.3    │  │  5 TSLA BUY  → OPEN ...        │ │
│                      │  │  3 ETH BUY   → SOLD -$120 ❌   │ │
│  [Follow AI Signal]  │  └─────────────────────────────────┘ │
└──────────────────────┴──────────────────────────────────────┘
```

### 4. ⏮ Backtest Screen
```
┌─────────────────────────────────────────────────────────────┐
│  STRATEGY: [RSI + MACD ▼]  SYMBOL: [AAPL]  PERIOD: [2Y]   │
│  [▶ Run Backtest]                                           │
├─────────────────────────────────────────────────────────────┤
│  RESULTS                                                     │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐   │
│  │Total Ret │ Win Rate │  Sharpe  │Max Draw  │ P-Factor │   │
│  │ +34.2%  │  68.5%   │  1.82    │ -8.3%    │   2.1    │   │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘   │
│                                                              │
│  EQUITY CURVE                                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  📈 Visual chart showing portfolio growth over time │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  TRADE LOG (248 trades)                                      │
│  ┌────────┬───────┬────────┬──────────┬────────────────┐    │
│  │ Date   │Symbol │ Action │  P&L     │  Reason        │    │
│  │Jan 2024│ AAPL  │  BUY   │ +$245    │ RSI oversold   │    │
│  │Feb 2024│ AAPL  │  SELL  │ Closed   │ MACD crossover │    │
│  └────────┴───────┴────────┴──────────┴────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 5. 📚 Learn Screen
```
┌─────────────────────────────────────────────────────────────┐
│  📚 TRADING ACADEMY                                          │
├─────────────────────────────────────────────────────────────┤
│  TRACKS                                                      │
│  ┌────────────────┬─────────────────┬────────────────────┐  │
│  │ 🟢 BEGINNER    │ 🟡 INTERMEDIATE  │ 🔴 ADVANCED        │  │
│  │ What is RSI?   │ MACD Strategies │ LSTM Deep Dive     │  │
│  │ Candlesticks   │ Pattern Trading │ Ensemble Models    │  │
│  │ Support/Resist │ Risk Management │ Algo Trading       │  │
│  └────────────────┴─────────────────┴────────────────────┘  │
│                                                              │
│  CURRENT LESSON: "Understanding RSI"                        │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  📖 Explanation + Live chart showing RSI in action  │    │
│  │  ❓ Quiz at the end of each lesson                  │    │
│  │  ✅ Mark complete → unlock next lesson              │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎭 Animation Specs (Framer Motion)

```typescript
// Page transitions
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit:    { opacity: 0, y: -20 }
};

// Card hover effect
const cardVariants = {
  rest:  { scale: 1, boxShadow: "0 0 0px rgba(61,130,246,0)" },
  hover: { scale: 1.02, boxShadow: "0 0 20px rgba(61,130,246,0.3)" }
};

// Signal badge pulse (BUY = green pulse)
const signalPulse = {
  animate: { scale: [1, 1.05, 1], transition: { repeat: Infinity, duration: 2 } }
};

// Number counter animation (portfolio value)
// Use: react-countup library

// Skeleton loader shimmer
// Use: CSS animation with gradient sweep
```

---

## 📱 Responsive Breakpoints
```
Mobile:  < 768px   → Single column, bottom navigation
Tablet:  768-1024px → 2-column layout
Desktop: > 1024px  → Full 3-column dashboard
```

---

## 🌟 Key UX Principles

1. **Zero Confusion** — Every indicator has a "?" tooltip explaining it
2. **Color Language** — Green=BUY/Profit, Red=SELL/Loss, Yellow=HOLD/Neutral
3. **Progressive Disclosure** — Show summary first, details on expand
4. **Instant Feedback** — Skeleton loaders, no blank screens
5. **Educational First** — Always explain WHY an AI made a decision
6. **Safe Environment** — Clear "PAPER TRADING ONLY" banner always visible

---

## ✅ Implemented Components (Pro Max UI)

| File | Component | Description |
|------|-----------|-------------|
| `src/styles/design-tokens.css` | Design System | Full CSS variable token system, keyframes, scrollbars |
| `src/components/dashboard/DashboardLayout.tsx` | `DashboardLayout` | CSS Grid shell — Sidebar + Navbar + 4 glass panels |
| `src/components/dashboard/TickerCard.tsx` | `TickerCard` | Live price card with `useDeferredValue`, flash animations |
| `src/hooks/useLivePrice.ts` | `useLivePrice` | React 18 WebSocket hook (mock + real), GBM simulation |
| `src/components/simulator/OrderEntryPanel.tsx` | `OrderEntryPanel` | Buy/Sell form — floating labels, micro-interactions, R:R calc |
| `src/pages/Dashboard.tsx` | `Dashboard` | Full page wiring all components together |

### Component Feature Matrix

| Feature | DashboardLayout | TickerCard | OrderEntryPanel |
|---------|----------------|------------|-----------------|
| Glassmorphism panels | ✅ | ✅ | ✅ (parent) |
| Framer Motion entrance | ✅ staggered | ✅ price counter | ✅ tab slide |
| Responsive layout | ✅ CSS Grid | ✅ flex | ✅ grid fields |
| Dark theme tokens | ✅ | ✅ | ✅ |
| useDeferredValue (React 18) | — | ✅ | — |
| Mock WebSocket simulation | — | ✅ GBM | — |
| Color flash on change | — | ✅ green/red | ✅ button glow |
| Floating label inputs | — | — | ✅ |
| Real-time validation | — | — | ✅ |
| Risk/Reward calculator | — | — | ✅ |
| AI signal quick-fill | — | — | ✅ |
| Collapsible sidebar | ✅ | — | — |
| Skeleton loaders | ✅ | — | — |
