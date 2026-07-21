# Trading Mentor Backend

FastAPI service — market data, indicators, ML signals, LLM explanations, backtesting.

## Quick start
```bash
python -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs for interactive API.

## Testing
```bash
pytest --cov=app --cov-report=term-missing
```

## Lint
```bash
ruff check app
```

See root [`README.md`](../README.md) for full docs.
