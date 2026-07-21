"""
symbols.py — Crypto symbol registry & Binance mapping.

The app uses Yahoo-style crypto symbols (e.g. "BTC-USD") while Binance
uses pair symbols (e.g. "BTCUSDT", where USDT is treated as a USD proxy).
This module is the single source of truth for which crypto we support and
how the two symbol conventions map to each other.
"""

from __future__ import annotations

# App symbol → Binance spot symbol (USDT pairs proxy USD)
CRYPTO_MAP: dict[str, str] = {
    "BTC-USD":   "BTCUSDT",
    "ETH-USD":   "ETHUSDT",
    "SOL-USD":   "SOLUSDT",
    "BNB-USD":   "BNBUSDT",
    "XRP-USD":   "XRPUSDT",
    "ADA-USD":   "ADAUSDT",
    "DOGE-USD":  "DOGEUSDT",
    "AVAX-USD":  "AVAXUSDT",
    "MATIC-USD": "MATICUSDT",
    "LINK-USD":  "LINKUSDT",
    "DOT-USD":   "DOTUSDT",
    "LTC-USD":   "LTCUSDT",
}

# Reverse map for inbound Binance messages (BTCUSDT → BTC-USD)
BINANCE_TO_APP: dict[str, str] = {v: k for k, v in CRYPTO_MAP.items()}

# Stable, ordered list of what the UI can show as "real-time" out of the box
SUPPORTED_CRYPTO: list[str] = list(CRYPTO_MAP.keys())


def is_crypto(symbol: str) -> bool:
    """True if we can serve this symbol from Binance (real-time)."""
    s = symbol.upper()
    if s in CRYPTO_MAP:
        return True
    # Heuristic for symbols not in the curated map
    return s.endswith(("-USD", "-USDT", "-USDC", "USDT"))


def to_binance(symbol: str) -> str:
    """Map an app symbol to a Binance spot symbol (USDT pair)."""
    s = symbol.upper()
    if s in CRYPTO_MAP:
        return CRYPTO_MAP[s]
    base = (
        s.replace("-USDT", "")
         .replace("-USDC", "")
         .replace("-USD", "")
         .replace("USDT", "")
         .replace("/", "")
    )
    return f"{base}USDT"


def from_binance(binance_symbol: str) -> str:
    """Map a Binance symbol back to an app symbol (BTCUSDT → BTC-USD)."""
    s = binance_symbol.upper()
    if s in BINANCE_TO_APP:
        return BINANCE_TO_APP[s]
    if s.endswith("USDT"):
        return f"{s[:-4]}-USD"
    return s
