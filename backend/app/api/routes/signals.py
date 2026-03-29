"""
api/routes/signals.py — AI signal endpoint
"""

from fastapi import APIRouter, Query
from app.data.fetcher   import fetch_ohlcv
from app.data.processor import clean_ohlcv
from app.models.ensemble import ensemble_signal
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("/signal/{symbol}")
async def get_signal(symbol: str):
    df = fetch_ohlcv(symbol.upper(), period="1Y", interval="1D")
    df = clean_ohlcv(df)
    result = ensemble_signal(df)
    result["symbol"] = symbol.upper()
    return result
