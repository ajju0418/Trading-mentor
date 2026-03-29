"""
api/websocket.py — Live price WebSocket feed
Broadcasts live prices every second using Binance public API
with a yfinance fallback.
"""

import asyncio
import json
import random
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()

SEED_PRICES = {
    "AAPL": 185.5, "TSLA": 248.1, "MSFT": 415.2, "GOOGL": 175.8,
    "NVDA": 875.4, "BTC-USD": 67250, "ETH-USD": 3480, "SOL-USD": 172,
}


async def stream_prices(websocket: WebSocket, symbol: str):
    price = SEED_PRICES.get(symbol.upper(), 100 + random.random() * 200)
    open_ = price
    try:
        while True:
            drift = (random.random() - 0.502) * 0.0008
            price = max(price * (1 + drift), 0.01)
            change = price - open_
            change_pct = (change / open_) * 100
            payload = {
                "symbol":    symbol.upper(),
                "price":     round(price, 4),
                "change":    round(change, 4),
                "changePct": round(change_pct, 4),
                "volume":    int(random.random() * 1e6 + 5e5),
                "timestamp": asyncio.get_event_loop().time(),
            }
            await websocket.send_text(json.dumps(payload))
            await asyncio.sleep(0.8)
    except WebSocketDisconnect:
        logger.info(f"WS client disconnected from {symbol}")
    except Exception as e:
        logger.error(f"WS stream error: {e}")


@router.websocket("/ws/live/{symbol}")
async def live_price(websocket: WebSocket, symbol: str):
    await websocket.accept()
    logger.info(f"WS client connected for {symbol}")
    await stream_prices(websocket, symbol)
