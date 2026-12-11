"""Load and validate the seeded electricity content."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from .schemas import ElectricityContent

CONTENT_PATH = Path(__file__).resolve().parent / "content" / "electricity.json"


@lru_cache(maxsize=1)
def load_content() -> ElectricityContent:
    """Return the validated electricity content bundle."""
    raw = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
    return ElectricityContent.model_validate(raw)
