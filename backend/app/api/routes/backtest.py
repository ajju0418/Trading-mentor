"""
api/routes/backtest.py — Run a strategy backtest
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.data.fetcher    import fetch_ohlcv
from app.data.processor  import clean_ohlcv
from app.backtester.engine import BacktestEngine
from app.strategies       import STRATEGY_MAP
from app.utils.logger import get_logger
import pandas as pd

logger = get_logger(__name__)
router = APIRouter()


class BacktestRequest(BaseModel):
    symbol:   str
    strategy: str
    start:    str  # YYYY-MM-DD
    end:      str  # YYYY-MM-DD


@router.post("/backtest")
async def run_backtest(req: BacktestRequest):
    strategy_fn = STRATEGY_MAP.get(req.strategy)
    if not strategy_fn:
        raise HTTPException(status_code=400, detail=f"Unknown strategy: {req.strategy}. Available: {list(STRATEGY_MAP)}")

    df = fetch_ohlcv(req.symbol.upper(), period="2Y", interval="1D")
    df = clean_ohlcv(df)

    # Filter by date range
    df["date_str"] = pd.to_datetime(df["time"], unit="s").dt.date.astype(str)
    df = df[(df["date_str"] >= req.start) & (df["date_str"] <= req.end)].drop(columns="date_str")

    if len(df) < 30:
        raise HTTPException(status_code=422, detail="Not enough data in date range. Try a wider range.")

    engine = BacktestEngine(df)
    result = engine.run(strategy_fn)
    return result
