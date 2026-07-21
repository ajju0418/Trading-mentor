"""
api/websocket.py — Live price WebSocket feed.

Streams REAL market data:
  • Crypto → proxied from Binance's public WebSocket
    (wss://data-stream.binance.vision — no key, not geo-blocked).
  • Anything else (or when the upstream is unreachable) → a clearly
    labelled simulated tick (`isReal: false`) so the UI never freezes.

Two entry points:
  • /ws/live/{symbol}  — single-symbol stream (used by the useLivePrice hook)
  • /ws/live           — multiplexed stream; client sends
                         {"action":"subscribe"|"unsubscribe","symbol":"BTC-USD"}
"""

import asyncio
import contextlib
import json
import random
import time

import websockets
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.data.symbols import is_crypto, to_binance, from_binance
from app.utils.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter()

SEED_PRICES = {
    "AAPL": 185.5, "TSLA": 248.1, "MSFT": 415.2, "GOOGL": 175.8,
    "NVDA": 875.4, "BTC-USD": 67250, "ETH-USD": 3480, "SOL-USD": 172,
    "BNB-USD": 580, "XRP-USD": 0.62, "DOGE-USD": 0.16,
}


class _Session:
    """Wraps a client WebSocket so multiple symbol streams can share it safely."""

    def __init__(self, ws: WebSocket):
        self.ws = ws
        self._lock = asyncio.Lock()

    async def send(self, payload: dict) -> None:
        async with self._lock:
            await self.ws.send_text(json.dumps(payload))


def _transform(data: dict, app_symbol: str) -> dict | None:
    """Binance @ticker payload → our normalised WSMessage shape."""
    try:
        return {
            "symbol":      from_binance(data.get("s", to_binance(app_symbol))),
            "price":       float(data["c"]),
            "open":        float(data["o"]),
            "high":        float(data["h"]),
            "low":         float(data["l"]),
            "change":      float(data["p"]),
            "changePct":   float(data["P"]),
            "volume":      float(data["v"]),
            "quoteVolume": float(data["q"]),
            "timestamp":   int(data.get("E", time.time() * 1000)),
            "isReal":      True,
            "source":      "binance",
        }
    except (KeyError, ValueError, TypeError):
        return None


async def _simulate(session: _Session, app_symbol: str, stop: asyncio.Event) -> None:
    """Labelled fallback stream for non-crypto symbols or when Binance is unreachable."""
    price = SEED_PRICES.get(app_symbol.upper(), 100 + random.random() * 200)
    open_ = price
    while not stop.is_set():
        price = max(price * (1 + (random.random() - 0.5) * 0.001), 0.01)
        change = price - open_
        await session.send({
            "symbol":    app_symbol.upper(),
            "price":     round(price, 4),
            "open":      round(open_, 4),
            "high":      round(max(price, open_), 4),
            "low":       round(min(price, open_), 4),
            "change":    round(change, 4),
            "changePct": round(change / open_ * 100, 4),
            "volume":    int(random.random() * 1e6 + 5e5),
            "timestamp": int(time.time() * 1000),
            "isReal":    False,
            "source":    "sim",
        })
        with contextlib.suppress(asyncio.TimeoutError):
            await asyncio.wait_for(stop.wait(), timeout=1.0)


async def _forward_symbol(session: _Session, app_symbol: str, stop: asyncio.Event) -> None:
    """Stream one symbol to the client until `stop` is set. Reconnects on upstream drops."""
    if not is_crypto(app_symbol):
        await _simulate(session, app_symbol, stop)
        return

    bn_symbol = to_binance(app_symbol).lower()
    url = f"{settings.binance_ws_url}/ws/{bn_symbol}@ticker"
    backoff = 1.0

    while not stop.is_set():
        try:
            async with websockets.connect(url, ping_interval=180, ping_timeout=60, max_queue=64) as up:
                backoff = 1.0
                logger.info(f"Binance upstream connected: {app_symbol} ({bn_symbol})")
                while not stop.is_set():
                    raw = await asyncio.wait_for(up.recv(), timeout=90)
                    payload = _transform(json.loads(raw), app_symbol)
                    if payload:
                        await session.send(payload)
        except asyncio.CancelledError:
            raise
        except Exception as e:
            logger.warning(f"Binance upstream {app_symbol} dropped: {e}; reconnecting in {backoff:.0f}s")
            with contextlib.suppress(asyncio.TimeoutError):
                await asyncio.wait_for(stop.wait(), timeout=backoff)
            backoff = min(backoff * 2, 15)


@router.websocket("/ws/live/{symbol}")
async def live_price(websocket: WebSocket, symbol: str):
    """Single-symbol live stream."""
    await websocket.accept()
    session = _Session(websocket)
    stop = asyncio.Event()
    task = asyncio.create_task(_forward_symbol(session, symbol.upper(), stop))
    logger.info(f"WS client connected for {symbol}")
    try:
        while True:                      # block until the client disconnects
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info(f"WS client disconnected from {symbol}")
    finally:
        stop.set()
        task.cancel()
        with contextlib.suppress(Exception):
            await task


@router.websocket("/ws/live")
async def live_multi(websocket: WebSocket):
    """Multiplexed stream — subscribe/unsubscribe to many symbols on one socket."""
    await websocket.accept()
    session = _Session(websocket)
    streams: dict[str, tuple[asyncio.Task, asyncio.Event]] = {}

    def _start(sym: str) -> None:
        sym = sym.upper()
        if sym in streams:
            return
        stop = asyncio.Event()
        task = asyncio.create_task(_forward_symbol(session, sym, stop))
        streams[sym] = (task, stop)

    def _stop(sym: str) -> None:
        item = streams.pop(sym.upper(), None)
        if item:
            task, stop = item
            stop.set()
            task.cancel()

    try:
        while True:
            msg = await websocket.receive_text()
            try:
                data = json.loads(msg)
            except json.JSONDecodeError:
                continue
            action, sym = data.get("action"), data.get("symbol")
            if action == "subscribe" and sym:
                _start(sym)
            elif action == "unsubscribe" and sym:
                _stop(sym)
    except WebSocketDisconnect:
        logger.info("WS multiplex client disconnected")
    finally:
        for task, stop in streams.values():
            stop.set()
            task.cancel()
        with contextlib.suppress(Exception):
            await asyncio.gather(*[t for t, _ in streams.values()], return_exceptions=True)
