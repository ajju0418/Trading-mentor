"""Unit tests for technical indicators."""
import numpy as np
import pandas as pd
import pytest


@pytest.fixture
def sample_ohlcv() -> pd.DataFrame:
    """Deterministic 100-bar OHLCV series."""
    np.random.seed(42)
    n = 100
    close = 100 + np.cumsum(np.random.randn(n))
    high = close + np.abs(np.random.randn(n))
    low = close - np.abs(np.random.randn(n))
    open_ = close + np.random.randn(n) * 0.5
    volume = np.random.randint(1_000, 10_000, size=n)
    return pd.DataFrame({
        "open": open_, "high": high, "low": low, "close": close, "volume": volume
    })


def test_rsi_bounds(sample_ohlcv):
    """RSI must be between 0 and 100."""
    try:
        from app.indicators.momentum import compute_rsi
    except ImportError:
        pytest.skip("compute_rsi not implemented yet")
    rsi = compute_rsi(sample_ohlcv["close"], period=14)
    rsi = rsi.dropna()
    assert (rsi >= 0).all() and (rsi <= 100).all()


def test_ema_length(sample_ohlcv):
    try:
        from app.indicators.trend import compute_ema
    except ImportError:
        pytest.skip("compute_ema not implemented yet")
    ema = compute_ema(sample_ohlcv["close"], period=20)
    assert len(ema) == len(sample_ohlcv)


def test_indicator_module_importable():
    """Sanity: the indicators package should import without error."""
    import app.indicators  # noqa: F401
