"""
LLM Signal Explainer — uses Groq (free, fast Llama-3.1)
Get your free API key: https://console.groq.com/keys
"""
import os
from typing import Optional

try:
    from groq import Groq
    _GROQ_AVAILABLE = True
except ImportError:
    _GROQ_AVAILABLE = False


SYSTEM_PROMPT = """You are TradeMentor AI — a friendly, plain-English trading tutor.
You explain technical trading signals to BEGINNERS in a warm, non-scary way.

Rules:
- Use simple analogies (like traffic lights, weather forecasts, cricket scores)
- Never guarantee profits. Always mention "this is educational, not financial advice"
- Keep response under 150 words
- Use bullet points and emojis for readability
- Explain WHY the signal is what it is, referencing the indicators
"""


def _fallback_explanation(symbol: str, signal: str, confidence: float, indicators: dict) -> str:
    """Rule-based explanation when Groq is unavailable."""
    emoji = {"BUY": "🟢", "SELL": "🔴", "HOLD": "🟡"}.get(signal, "⚪")
    rsi = indicators.get("rsi", 50)
    rsi_note = "oversold — might bounce up" if rsi < 30 else "overbought — might drop" if rsi > 70 else "neutral"
    return (
        f"{emoji} **{signal}** on **{symbol}** ({confidence:.0%} confidence)\n\n"
        f"• RSI is {rsi:.1f} ({rsi_note})\n"
        f"• Think of this like a weather forecast — not a certainty!\n"
        f"• Always use stop-loss to protect your capital.\n\n"
        f"_📚 Educational only — not financial advice._"
    )


def explain_signal(
    symbol: str,
    signal: str,
    confidence: float,
    indicators: dict,
    price: Optional[float] = None,
) -> str:
    """
    Generate a plain-English explanation of a trading signal.
    Falls back to rule-based text if Groq API key is missing.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or not _GROQ_AVAILABLE:
        return _fallback_explanation(symbol, signal, confidence, indicators)

    client = Groq(api_key=api_key)

    user_prompt = f"""Explain this trading signal to a beginner:

Symbol: {symbol}
Signal: {signal}
Confidence: {confidence:.0%}
Current Price: ${price if price else 'N/A'}

Technical Indicators:
- RSI: {indicators.get('rsi', 'N/A')}
- MACD: {indicators.get('macd', 'N/A')}
- EMA20: {indicators.get('ema20', 'N/A')}
- EMA50: {indicators.get('ema50', 'N/A')}
- Bollinger position: {indicators.get('bb_position', 'N/A')}

Why is the AI suggesting {signal}? What should the user watch out for?
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.1-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.5,
            max_tokens=400,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return _fallback_explanation(symbol, signal, confidence, indicators) + f"\n\n_(LLM unavailable: {e})_"
