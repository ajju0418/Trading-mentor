"""
api/routes/learn.py — Learning content endpoint
"""

from fastapi import APIRouter

router = APIRouter()

LESSONS = [
    {"id":"1","title":"What is the Stock Market?","track":"Beginner","duration":"8 min","completed":False},
    {"id":"2","title":"Candlestick Charts Explained","track":"Beginner","duration":"10 min","completed":False},
    {"id":"3","title":"Support & Resistance Levels","track":"Beginner","duration":"12 min","completed":False},
    {"id":"4","title":"Moving Averages (SMA & EMA)","track":"Intermediate","duration":"15 min","completed":False},
    {"id":"5","title":"RSI — Momentum Trading","track":"Intermediate","duration":"12 min","completed":False},
    {"id":"6","title":"MACD Deep Dive","track":"Intermediate","duration":"14 min","completed":False},
    {"id":"7","title":"Bollinger Bands & Volatility","track":"Intermediate","duration":"11 min","completed":False},
    {"id":"8","title":"Risk Management Fundamentals","track":"Intermediate","duration":"18 min","completed":False},
    {"id":"9","title":"Chart Pattern Mastery","track":"Advanced","duration":"20 min","locked":True},
    {"id":"10","title":"ML-Based Trading Signals","track":"Advanced","duration":"25 min","locked":True},
]


@router.get("/lessons")
async def get_lessons():
    return LESSONS


@router.get("/lesson/{lesson_id}")
async def get_lesson(lesson_id: str):
    lesson = next((l for l in LESSONS if l["id"] == lesson_id), None)
    if not lesson:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Lesson not found")
    return {**lesson, "content": f"Full content for lesson {lesson_id} would be here."}
