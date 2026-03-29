"""
api/routes/simulator.py — Paper trading state (stored in SQLite)
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import uuid, time

router = APIRouter()

# In-memory paper portfolio per session (extend to DB if needed)
_portfolio: dict = {
    "capital":   10000.0,
    "positions": [],
    "trades":    [],
}


class OpenPositionRequest(BaseModel):
    symbol:  str
    side:    str   # "buy" | "sell"
    qty:     int
    price:   float


class ClosePositionRequest(BaseModel):
    position_id: str
    exit_price:  float


@router.get("/portfolio")
async def get_portfolio():
    return _portfolio


@router.post("/open")
async def open_position(req: OpenPositionRequest):
    cost = req.qty * req.price
    if cost > _portfolio["capital"]:
        return {"error": "Insufficient capital"}
    _portfolio["capital"] -= cost
    pos = {
        "id":        str(uuid.uuid4()),
        "symbol":    req.symbol,
        "side":      req.side,
        "qty":       req.qty,
        "entry":     req.price,
        "current":   req.price,
        "openedAt":  time.strftime("%Y-%m-%d"),
    }
    _portfolio["positions"].append(pos)
    return {"status": "opened", "position": pos}


@router.post("/close")
async def close_position(req: ClosePositionRequest):
    pos = next((p for p in _portfolio["positions"] if p["id"] == req.position_id), None)
    if not pos:
        return {"error": "Position not found"}
    pnl = (req.exit_price - pos["entry"]) * pos["qty"] * (1 if pos["side"] == "buy" else -1)
    _portfolio["capital"] += pos["qty"] * req.exit_price
    _portfolio["positions"] = [p for p in _portfolio["positions"] if p["id"] != req.position_id]
    trade = {**pos, "exit": req.exit_price, "pnl": round(pnl, 2), "date": time.strftime("%b %d")}
    _portfolio["trades"].insert(0, trade)
    return {"status": "closed", "pnl": round(pnl, 2)}


@router.post("/reset")
async def reset_portfolio():
    _portfolio.update({"capital": 10000.0, "positions": [], "trades": []})
    return {"status": "reset"}
