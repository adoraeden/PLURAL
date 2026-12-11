"""Run Adaptive Data only after a reviewed estimate within the credit cap.

This is deliberately a separate, explicit step. It refuses to run when:

- ``estimate.json`` is missing or still marked as an estimate-only record,
- the reviewed dataset changed after the quote,
- the quote is above the 150-credit cap,
- the ``--confirm`` flag is absent.

Usage::

    python experiments/adaption/run_adaption.py --confirm

On success it writes ``run.json`` and downloads the adapted CSV.
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone

from common import (
    APPROVED_CAP,
    BRAND_CONTROLS,
    COLUMN_MAPPING,
    DATASET_CSV,
    ESTIMATE_JSON,
    JOB_SPECIFICATION,
    OUTPUT_CSV,
    RUN_JSON,
    file_sha256,
    require_key,
)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the Adaption experiment")
    parser.add_argument(
        "--confirm",
        action="store_true",
        help="confirm that the recorded estimate has been reviewed",
    )
    args = parser.parse_args()

    if not args.confirm:
        raise SystemExit(
            "No run started. Review estimate.json, then rerun with --confirm."
        )

    if not ESTIMATE_JSON.is_file():
        raise SystemExit("estimate.json is missing. Request an estimate first.")

    estimate = json.loads(ESTIMATE_JSON.read_text(encoding="utf-8"))
    if not estimate.get("within_cap"):
        raise SystemExit("The recorded quote is over the approved cap.")
    if float(estimate.get("estimated_credits_consumed", 0)) > APPROVED_CAP:
        raise SystemExit("The recorded quote is over the approved cap.")
    if estimate.get("source_sha256") != file_sha256(DATASET_CSV):
        raise SystemExit(
            "dataset.csv changed after the quote. Request a new estimate."
        )

    key = require_key()
    try:
        from adaption import Adaption
    except ImportError as exc:
        raise SystemExit(
            "The Adaption SDK is not installed. Run: "
            "python -m pip install -r experiments/adaption/requirements.txt"
        ) from exc

    client = Adaption(api_key=key)
    dataset_id = estimate["dataset_id"]

    record: dict = {
        "started_at": datetime.now(timezone.utc).isoformat(),
        "status": "starting",
        "dataset_id": dataset_id,
        "run_id": None,
        "estimate_credits": estimate["estimated_credits_consumed"],
        "approved_cap": APPROVED_CAP,
        "column_mapping": COLUMN_MAPPING,
        "job_specification": JOB_SPECIFICATION,
        "brand_controls": BRAND_CONTROLS,
        "actual_credits": None,
        "output_file": None,
        "error": None,
    }

    try:
        run = client.datasets.adapt(
            dataset_id,
            column_mapping=COLUMN_MAPPING,
            job_specification=JOB_SPECIFICATION,
            brand_controls=BRAND_CONTROLS,
        )
    except Exception as exc:
        record["status"] = "error"
        record["error"] = str(exc)
        record["finished_at"] = datetime.now(timezone.utc).isoformat()
        RUN_JSON.write_text(
            json.dumps(record, indent=2) + "\n", encoding="utf-8"
        )
        raise

    record["status"] = "started"
    record["run_id"] = getattr(run, "run_id", None)
    # The adapt response reports the reserved credit cost even for a real run.
    record["actual_credits"] = float(
        getattr(run, "estimated_credits_consumed", 0) or 0
    )
    RUN_JSON.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print(f"run started: {record['run_id']}")

    try:
        status = client.datasets.wait_for_completion(dataset_id, timeout=3600)
        record["status"] = status.status
        if status.status == "failed":
            error = status.error_data
            record["error"] = (error and error.message) or "unknown error"
        else:
            client.datasets.download(dataset_id, file_format="csv").write_to_file(
                str(OUTPUT_CSV)
            )
            record["output_file"] = "experiments/adaption/adapted-output.csv"
    except Exception as exc:  # keep the partial record honest
        record["status"] = "error"
        record["error"] = str(exc)
        raise
    finally:
        record["finished_at"] = datetime.now(timezone.utc).isoformat()
        RUN_JSON.write_text(
            json.dumps(record, indent=2) + "\n", encoding="utf-8"
        )

    if record["status"] == "failed":
        raise SystemExit(f"adaptation failed: {record['error']}")

    print(f"finished: {record['status']}")
    print("wrote run.json and adapted-output.csv")


if __name__ == "__main__":
    main()
