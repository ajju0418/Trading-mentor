"""
/api/explain/{symbol} — LLM-powered plain-English signal explanations
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.llm_explainer import explain_signal

router = APIRouter()


class ExplainResponse(BaseModel):
    symbol: str
    signal: str
    confidence: float
    explanation: str
    powered_by: str = "Groq · Llama-3.1-70b"


@router.get("/explain/{symbol}", response_model=ExplainResponse)
async def explain(symbol: str):
    """
    Generate a beginner-friendly explanation for a symbol's current AI signal.
    Uses Groq LLM if GROQ_API_KEY is set, otherwise falls back to rule-based text.
    """
    symbol = symbol.upper()

    # Fetch current signal + indicators
    try:
        from app.api.routes.signals import get_signal
        signal_data = await get_signal(symbol)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Could not fetch signal for {symbol}: {e}")

    # Extract fields defensively (works with dict or pydantic response)
    if hasattr(signal_data, "dict"):
        signal_data = signal_data.dict()

    signal = signal_data.get("signal", "HOLD")
    confidence = float(signal_data.get("confidence", 0.5))
    indicators = signal_data.get("indicators", {}) or {}
    price = signal_data.get("price")

    explanation = explain_signal(
        symbol=symbol,
        signal=signal,
        confidence=confidence,
        indicators=indicators,
        price=price,
    )

    return ExplainResponse(
        symbol=symbol,
        signal=signal,
        confidence=confidence,
        explanation=explanation,
    )


@router.post("/explain")
async def explain_custom(payload: dict):
    """Explain any custom signal payload (useful for what-if scenarios)."""
    symbol = payload.get("symbol", "UNKNOWN").upper()
    explanation = explain_signal(
        symbol=symbol,
        signal=payload.get("signal", "HOLD"),
        confidence=float(payload.get("confidence", 0.5)),
        indicators=payload.get("indicators", {}),
        price=payload.get("price"),
    )
    return {"symbol": symbol, "explanation": explanation}
