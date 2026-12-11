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

The documented Adaptive Data flow is:

1. Upload `dataset.csv` (or create a dataset from it in the dashboard).
2. Map columns: `original_content` as the source text; the explanation fields as
   target formats; `quality_notes` as review context if the tool supports it.
3. **Request an estimate first.** The estimate validates the configuration and
   returns a quote without starting the run.
4. Record the quote in `docs/adaption-experiment.md`.
5. Only run the adaptation if the quote is **at or below 150 credits** and the
   result is likely to be useful. The approved experiment cap is 150 credits.
6. Export the result and compare it with the original rows.
7. Record the dataset version, run information, and actual credit consumption.

No estimate has been requested and no credits have been spent yet.
