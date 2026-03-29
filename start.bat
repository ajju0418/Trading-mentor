@echo off
title TradeMentor — Startup

echo.
echo  ========================================
echo   TradeMentor — AI Trading Education
echo   Starting Backend + Frontend...
echo  ========================================
echo.

:: ── Backend ──────────────────────────────────────────────────
echo [1/3] Installing Python backend dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt --quiet

echo [2/3] Starting FastAPI backend on http://localhost:8000
start "TradeMentor Backend" cmd /k "cd /d %~dp0backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

:: ── Frontend ─────────────────────────────────────────────────
echo [3/3] Installing & starting React frontend on http://localhost:5173
cd /d "%~dp0frontend"
call npm install --silent
start "TradeMentor Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo  ✅ Both servers starting...
echo.
echo  Open in browser:
echo    Frontend  → http://localhost:5173
echo    API Docs  → http://localhost:8000/docs
echo.
pause
