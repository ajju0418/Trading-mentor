"""Pytest configuration + shared fixtures."""
import os
import sys
import pytest
from fastapi.testclient import TestClient

# Make `app` importable when running `pytest` from repo root or backend/
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def client() -> TestClient:
    return TestClient(app)
