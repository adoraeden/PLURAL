"""Shared test fixtures.

The database URL is set before the application is imported so tests never
touch the development database.
"""

from __future__ import annotations

import os
import tempfile
from collections.abc import Iterator
from pathlib import Path

_TEST_DIR = Path(tempfile.mkdtemp(prefix="plural-tests-"))
os.environ["DATABASE_URL"] = f"sqlite:///{(_TEST_DIR / 'test.db').as_posix()}"
os.environ["ALLOWED_ORIGINS"] = "http://localhost:5173"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def client() -> Iterator[TestClient]:
    """A client with startup seeding enabled."""
    with TestClient(app) as test_client:
        yield test_client
