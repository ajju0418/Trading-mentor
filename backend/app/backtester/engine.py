"""
backtester/engine.py — Core event-driven backtest engine
"""

import pandas as pd
import numpy as np
from typing import Callable, Dict, Any
from app.utils.logger import get_logger

logger = get_logger(__name__)


class BacktestEngine:
    def __init__(self, df: pd.DataFrame, initial_capital: float = 10_000):
        self.df = df.copy().reset_index(drop=True)
        self.capital       = initial_capital
        self.initial_cap   = initial_capital
        self.position      = 0   # shares held
        self.entry_price   = 0.0
        self.trades: list  = []
        self.equity_curve: list = []

    def run(self, strategy_fn: Callable[[pd.DataFrame, int], str]) -> Dict[str, Any]:
        """
        strategy_fn(df, i) → 'BUY' | 'SELL' | 'HOLD'
        Returns a results dict.
        """
        for i in range(len(self.df)):
            price  = float(self.df["close"].iloc[i])
            signal = strategy_fn(self.df, i)

            if signal == "BUY" and self.position == 0:
                shares = self.capital // price
                if shares > 0:
                    self.position    = shares
                    self.entry_price = price
                    self.capital    -= shares * price

            elif signal == "SELL" and self.position > 0:
                exit_price = price
                pnl = (exit_price - self.entry_price) * self.position
                self.capital += self.position * exit_price
                self.trades.append({
                    "date":  str(pd.to_datetime(self.df["time"].iloc[i], unit="s").date()),
                    "side":  "sell",
                    "price": exit_price,
                    "pnl":   round(pnl, 2),
                })
                self.position = 0

            equity = self.capital + self.position * price
            self.equity_curve.append({
                "date":   str(pd.to_datetime(self.df["time"].iloc[i], unit="s").date()),
                "equity": round(equity, 2),
            })

        # Close open position at end
        if self.position > 0:
            last_price = float(self.df["close"].iloc[-1])
            pnl = (last_price - self.entry_price) * self.position
            self.capital += self.position * last_price
            self.trades.append({"date": self.equity_curve[-1]["date"], "side": "sell", "price": last_price, "pnl": round(pnl, 2)})
            self.position = 0

        from app.backtester.metrics import compute_metrics
        return compute_metrics(self.initial_cap, self.equity_curve, self.trades)
