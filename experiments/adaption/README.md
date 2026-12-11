# Adaption dataset (prepared)

A small, reviewed dataset of accessible electricity explanations, used for an
**offline content-quality experiment** with Adaption Adaptive Data. It is not a
runtime dependency: PLURAL's lesson page serves the seeded curriculum, and BKT
does not use this dataset.

## Why this dataset

The product question is narrow: can Adaption improve the quality of short,
accessible STEM explanations without losing scientific accuracy? A small,
carefully reviewed set is more honest evidence than a large generated one,
because every row can be checked against the source lesson by a human.

## Files

| File | Purpose |
| --- | --- |
| `prepare_dataset.py` | Deterministic generator; reads the seeded curriculum and writes the two data files plus the manifest. |
| `dataset.csv` | Upload format for Adaption Adaptive Data. |
| `dataset.jsonl` | Same rows, one JSON object per line, for inspection and diffing. |
| `dataset_manifest.json` | Row count, field list, source path, SHA-256 of the rows, and current status. |

## How the rows were built

- Source: `backend/app/content/electricity.json`, the same content the app serves.
- One row per assessment question: **10 examples across 5 concepts**
  (current, voltage, resistance, Ohm's law, simple circuits).
- `original_content`, `simplified_explanation`, and
  `step_by_step_explanation` are copied from the reviewed lesson fields.
- `screen_reader_description` uses the diagram description where one exists.
  For concepts without a diagram, the script uses hand-written text from
  `REVIEWED_SUPPLEMENTS` in `prepare_dataset.py`.
- `visual_relationship_description` likewise uses the diagram plus a stated
  spatial relationship, or hand-written text for diagram-free concepts.
- `question`, `expected_answer`, and `difficulty` come from the assessment
  questions; the answer text is resolved from `correct_option_id`.
- `quality_notes` records what the reviewer checked for that concept.

Every `REVIEWED_SUPPLEMENTS` entry and every `quality_notes` string was written
and read against the structured lesson by the project author. These are dataset
examples, **not validated accessibility content** and not a substitute for
testing with disabled students.

## Regenerate

```powershell
python experiments/adaption/prepare_dataset.py
```

The script is offline, makes no network calls, and spends no Adaption credits.
Re-running it should produce byte-identical data files. If the curriculum
changes, the manifest SHA-256 changes too, which makes the dataset version
visible in the experiment write-up.

## Adaption workflow

The scripts use the official Python SDK. Install it once, outside the backend
runtime:

```powershell
python -m pip install -r experiments/adaption/requirements.txt
```

Set the key in the environment or in `backend/.env` (never commit it):

```text
ADAPTION_API_KEY=pt_live_...
```

### 1. Request an estimate (free)

```powershell
python experiments/adaption/request_estimate.py
```

This uploads `dataset.csv`, waits for the import, and calls Adaptive Data with
`estimate=True`. It writes `estimate.json` and **does not start a run**.

Configuration:

| Role | Column |
| --- | --- |
| Universal prompt | Rewrite the source as an accessible electricity explanation for a secondary-school learner; keep the science exact, use plain words, explain relationships without relying on the diagram, add no facts. |
| Context | `original_content`, `step_by_step_explanation`, `quality_notes` |
| Completion | `simplified_explanation` |
| Length control | `concise` |
| Blueprint | Preserve units and equations; no diagnosis or disability categories; mark analogies. |
| Row limit | 10 |

### 2. Review the quote

Open `estimate.json`. The run is allowed only when:

- `within_cap` is `true` and `estimated_credits_consumed` is at or below **150**,
- the 10 imported rows look right,
- the configuration above is what you intended.

Record the quote in `docs/adaption-experiment.md` before running.

### 3. Run only after review

```powershell
python experiments/adaption/run_adaption.py --confirm
```

The script refuses to run if the estimate is missing, over the cap, or tied to a
different dataset file. It writes `run.json`, waits for completion, and downloads
`adapted-output.csv`.

### 4. Compare and record

Read the adapted rows against the originals, note regressions as well as
improvements, and fill in the pending sections of `docs/adaption-experiment.md`.
Do not put adapted content into the app without reviewing it first.

No estimate has been requested and no credits have been spent yet.
