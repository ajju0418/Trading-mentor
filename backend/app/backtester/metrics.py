"""
backtester/metrics.py — Sharpe, Max Drawdown, Win Rate, Profit Factor
"""

import numpy as np
from typing import Dict, Any, List


def compute_metrics(initial_capital: float, equity_curve: List[dict], trades: List[dict]) -> Dict[str, Any]:
    if not equity_curve:
        return {}

    equities = np.array([e["equity"] for e in equity_curve])
    final    = equities[-1]

    # Total return
    total_return = (final - initial_capital) / initial_capital * 100

    # Daily returns
    daily_returns = np.diff(equities) / equities[:-1]

    # Sharpe ratio (annualised, assuming 252 trading days)
    if daily_returns.std() == 0:
        sharpe = 0.0
    else:
        sharpe = float(np.sqrt(252) * daily_returns.mean() / daily_returns.std())

    # Max drawdown
    peak    = np.maximum.accumulate(equities)
    dd      = (equities - peak) / peak
    max_dd  = float(dd.min() * 100)

    # Win rate & profit factor
    pnls    = [t["pnl"] for t in trades]
    wins    = [p for p in pnls if p > 0]
    losses  = [p for p in pnls if p < 0]
    win_rate = (len(wins) / len(pnls) * 100) if pnls else 0
    gross_profit = sum(wins)
    gross_loss   = abs(sum(losses)) if losses else 1
    profit_factor = gross_profit / gross_loss

    return {
        "total_return":  round(total_return, 2),
        "sharpe_ratio":  round(sharpe, 3),
        "max_drawdown":  round(max_dd, 2),
        "win_rate":      round(win_rate, 1),
        "total_trades":  len(trades),
        "profit_factor": round(profit_factor, 3),
        "equity_curve":  equity_curve,
        "trades":        trades,
    }
