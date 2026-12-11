"""Shared helpers for the Adaption scripts.

The key is read from the environment first, then from ``backend/.env`` or the
repository-root ``.env``. Nothing here prints or stores the key.
"""

from __future__ import annotations

import hashlib
import os
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]

DATASET_CSV = HERE / "dataset.csv"
ESTIMATE_JSON = HERE / "estimate.json"
RUN_JSON = HERE / "run.json"
OUTPUT_CSV = HERE / "adapted-output.csv"

APPROVED_CAP = 150

# A shared instruction keeps the task identical for every row. Context supplies
# the per-row source material; completion is the reviewed accessible text that
# Adaptive Data is asked to improve.
UNIVERSAL_PROMPT = (
    "Rewrite the source explanation as an accessible electricity explanation "
    "for a secondary-school learner. Keep every scientific statement accurate "
    "and consistent with the source. Use short sentences and plain words. "
    "Explain relationships in words rather than relying on a diagram. Do not "
    "add facts, numbers, or claims that are not in the source."
)

COLUMN_MAPPING = {
    "universal_prompt": UNIVERSAL_PROMPT,
    "context": [
        "original_content",
        "step_by_step_explanation",
        "quality_notes",
    ],
    "completion": "simplified_explanation",
}

JOB_SPECIFICATION = {"max_rows": 10}

BRAND_CONTROLS = {
    "length": "concise",
    "blueprint": (
        "You write accessible STEM explanations. Preserve units and equations "
        "exactly. Never diagnose a learner or mention disability categories. "
        "Prefer concrete language over metaphors, and mark any analogy as an "
        "analogy."
    ),
}


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _parse_env_file(path: Path) -> str | None:
    if not path.is_file():
        return None
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        name, value = stripped.split("=", 1)
        if name.strip() == "ADAPTION_API_KEY":
            return value.strip().strip('"').strip("'") or None
    return None


def load_api_key() -> str | None:
    """Return the key from the environment or a local .env, never logging it."""
    key = os.getenv("ADAPTION_API_KEY", "").strip()
    if key:
        return key
    for candidate in (ROOT / "backend" / ".env", ROOT / ".env"):
        key = _parse_env_file(candidate)
        if key:
            return key
    return None


def require_key() -> str:
    key = load_api_key()
    if not key:
        raise SystemExit(
            "ADAPTION_API_KEY is not set.\n"
            "Set it in the environment, or add this line to backend/.env:\n"
            "  ADAPTION_API_KEY=pt_live_...\n"
            "Do not commit the key."
        )
    return key
