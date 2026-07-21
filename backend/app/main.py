"""
TradeMentor Backend — FastAPI Entry Point
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.api.routes import market, signals, predict, backtest, simulator, learn, explain, auth
from app.api.websocket import router as ws_router
from app.utils.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("TradeMentor API starting… 🚀")
    from app.data.storage import init_db
    init_db()
    yield
    logger.info("TradeMentor API shutting down.")

app = FastAPI(
    title="TradeMentor API",
    description="AI-Powered Trading Education Backend — Free & Open Source",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────
app.include_router(market.router,    prefix="/api/market",    tags=["Market Data"])
app.include_router(signals.router,   prefix="/api",           tags=["AI Signals"])
app.include_router(predict.router,   prefix="/api",           tags=["Predictions"])
app.include_router(backtest.router,  prefix="/api",           tags=["Backtesting"])
app.include_router(simulator.router, prefix="/api/simulator", tags=["Simulator"])
app.include_router(learn.router,     prefix="/api/learn",     tags=["Learning"])
app.include_router(explain.router,   prefix="/api",           tags=["LLM Explain"])
app.include_router(auth.router,      prefix="/api/auth",      tags=["Auth"])
app.include_router(ws_router,                                  tags=["WebSocket"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "TradeMentor API running 🚀", "docs": "/docs"}


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
