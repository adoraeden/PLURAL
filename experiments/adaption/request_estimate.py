"""Request an Adaption Adaptive Data estimate without starting a run.

This uploads the reviewed CSV, waits for import, and asks for a credit quote
with ``estimate=True``. It never starts adaptation and never spends credits.
The quote is written to ``estimate.json`` for the experiment record.

Usage::

    python experiments/adaption/request_estimate.py
"""

from __future__ import annotations

import csv
import json
from datetime import datetime, timezone

from common import (
    APPROVED_CAP,
    BRAND_CONTROLS,
    COLUMN_MAPPING,
    DATASET_CSV,
    ESTIMATE_JSON,
    JOB_SPECIFICATION,
    file_sha256,
    require_key,
)


def main() -> None:
    key = require_key()

    try:
        from adaption import Adaption
    except ImportError as exc:
        raise SystemExit(
            "The Adaption SDK is not installed.\n"
            "Run: python -m pip install -r experiments/adaption/requirements.txt"
        ) from exc

    if not DATASET_CSV.is_file():
        raise SystemExit(
            "dataset.csv is missing. Run prepare_dataset.py first."
        )

    with DATASET_CSV.open(encoding="utf-8", newline="") as handle:
        expected_rows = sum(1 for _ in csv.DictReader(handle))
    if expected_rows == 0:
        raise SystemExit("dataset.csv has no rows")

    client = Adaption(api_key=key)

    dataset = client.datasets.upload_file(str(DATASET_CSV))
    dataset_id = dataset.dataset_id
    print(f"uploaded dataset: {dataset_id}")

    status = client.datasets.wait_for_completion(dataset_id, timeout=1800)
    if status.status == "failed":
        error = status.error_data
        message = (error and error.message) or "unknown error"
        raise SystemExit(f"dataset import failed: {message}")
    if status.row_count != expected_rows:
        raise SystemExit(
            f"imported {status.row_count} rows but dataset.csv has {expected_rows}"
        )
    print(f"imported rows: {status.row_count}")

    estimate = client.datasets.adapt(
        dataset_id,
        column_mapping=COLUMN_MAPPING,
        job_specification=JOB_SPECIFICATION,
        brand_controls=BRAND_CONTROLS,
        estimate=True,
    )
    credits = float(estimate.estimated_credits_consumed)
    within_cap = credits <= APPROVED_CAP

    record = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "estimate only; no run started",
        "dataset_id": dataset_id,
        "source_file": "experiments/adaption/dataset.csv",
        "source_sha256": file_sha256(DATASET_CSV),
        "imported_rows": status.row_count,
        "max_rows": JOB_SPECIFICATION["max_rows"],
        "column_mapping": COLUMN_MAPPING,
        "job_specification": JOB_SPECIFICATION,
        "brand_controls": BRAND_CONTROLS,
        "estimated_credits_consumed": credits,
        "approved_cap": APPROVED_CAP,
        "within_cap": within_cap,
        "credits_spent": 0,
    }
    ESTIMATE_JSON.write_text(
        json.dumps(record, indent=2) + "\n", encoding="utf-8"
    )

    print(f"estimated credits: {credits:g} (cap {APPROVED_CAP})")
    print("within cap" if within_cap else "OVER CAP: do not run")
    print("wrote estimate.json; no credits were spent")


if __name__ == "__main__":
    main()
