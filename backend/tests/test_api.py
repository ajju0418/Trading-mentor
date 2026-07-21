"""Smoke tests for FastAPI endpoints."""


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


def test_openapi_docs_available(client):
    assert client.get("/docs").status_code == 200
    assert client.get("/openapi.json").status_code == 200


def test_explain_fallback_without_api_key(client, monkeypatch):
    """Even without GROQ_API_KEY, the endpoint should return a rule-based explanation."""
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    # Direct call to the service to avoid dependency on live signal route
    from app.services.llm_explainer import explain_signal
    text = explain_signal(
        symbol="AAPL",
        signal="BUY",
        confidence=0.82,
        indicators={"rsi": 28.5, "macd": 0.12},
        price=195.4,
    )
    assert "AAPL" in text
    assert "BUY" in text
    assert len(text) > 40
