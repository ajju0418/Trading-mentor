"""
api/routes/predict.py — Price prediction endpoint
"""

from fastapi import APIRouter
from app.data.fetcher   import fetch_ohlcv
from app.data.processor import clean_ohlcv
from app.models.lstm_model    import forecast_lstm
from app.models.prophet_model import forecast_prophet
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("/predict/{symbol}")
async def predict_price(symbol: str, days: int = 5):
    df   = fetch_ohlcv(symbol.upper(), period="1Y", interval="1D")
    df   = clean_ohlcv(df)
    lstm_f    = forecast_lstm(df, days)
    prophet_f = forecast_prophet(df, days)
    blended   = [(a + b) / 2 for a, b in zip(lstm_f, prophet_f)]
    return {
        "symbol":      symbol.upper(),
        "forecast":    [round(v, 4) for v in blended],
        "lstm":        [round(v, 4) for v in lstm_f],
        "prophet":     [round(v, 4) for v in prophet_f],
        "current_price": round(float(df["close"].iloc[-1]), 4),
        "days":        days,
    }
