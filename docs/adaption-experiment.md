# Adaption experiment

**Status: prepared, estimate pending.** The dataset exists and has been
reviewed. No Adaption estimate has been requested yet, no adaptation run has
happened, and no credits have been spent. Every result field below is marked
pending rather than filled with a guess.

## Why Adaption

PLURAL already has a transparent, independently implemented engine for mastery
(Bayesian Knowledge Tracing). Adaption is not used for that. The sponsor fit is
different and narrower: the hard part of accessible STEM content is writing
several accurate explanations of the same idea for different access needs. A
language model that can be adapted on reviewed accessible explanations is a
plausible way to improve that content work, while BKT and the rule engine stay
accountable and unchanged.

Adaptive Data was chosen over AutoScientist because it is a content-quality
experiment with a visible before/after artifact. It can be evaluated by reading,
which is appropriate for a small solo build and does not require claiming a
trained model.

## Dataset

- Source: `backend/app/content/electricity.json` (the curriculum the app serves).
- Generator: `experiments/adaption/prepare_dataset.py` (offline, deterministic).
- Files: `dataset.csv`, `dataset.jsonl`, `dataset_manifest.json`.
- Size: **10 examples across 5 concepts**.
- Concepts: current, voltage, resistance, Ohm's law, simple circuits.
- Fields: `example_id`, `subject`, `concept_id`, `original_content`,
  `simplified_explanation`, `step_by_step_explanation`,
  `screen_reader_description`, `visual_relationship_description`, `question`,
  `expected_answer`, `difficulty`, `accessibility_format`, `quality_notes`.
- Dataset version: see the `sha256` in `dataset_manifest.json`.
- Review: the project author read every row against the structured lesson.
  Diagram-free concepts use hand-written screen-reader and relationship text in
  the generator, not model output. These are examples, not validated
  accessibility content.

## Adaptive Data configuration

| Setting | Value |
| --- | --- |
| Task | Improve the quality of accessible explanations |
| Prompt | Universal instruction: rewrite as an accessible electricity explanation, keep the science exact, use plain words, add no facts |
| Context columns | `original_content`, `step_by_step_explanation`, `quality_notes` |
| Completion column | `simplified_explanation` |
| Length control | `concise` |
| Blueprint | Preserve units and equations; no diagnosis or disability categories; mark analogies |
| Rows | 10 (`max_rows: 10`) |
| Estimate | `estimate=True`, quote written to `experiments/adaption/estimate.json` |

The estimate is requested with `experiments/adaption/request_estimate.py`; the
run is a separate command that refuses to start above the cap. If the dashboard
exposes Invent a Dataset, Expanded Dataset, or Improved Data Quality, their
actual behaviour will be inspected and recorded here before use.

## Credit estimate

- Approved cap: **150 credits**.
- Estimate requested: **no**.
- Quoted estimate: **pending**.
- Decision: **pending**.
- Credits spent so far: **0**.

The documented workflow has an estimate-only step. The estimate will be
recorded before a run, and the run will not start if the quote exceeds the cap.

## Actual credit consumption

**Pending.** To be recorded from the dashboard after a run, with the starting
and ending balance if the dashboard shows both.

## Output quality observations

**Pending.** The review plan is fixed in advance so the result is not judged
after the fact:

1. Scientific accuracy: no statement contradicts the source lesson.
2. Access: the simplified and step-by-step versions keep the same answer.
3. Screen-reader text: describes relationships, not just appearance or colour.
4. Reading level: shorter sentences, no unexplained jargon.
5. Regression: flag any row where the adapted text is worse than the reviewed
   original, and keep the original in the product.

## Before and after examples

**Pending.** At least two rows will be quoted side by side: one where the adapted
text is clearly better, and one where it is not, if such a row exists.

## AutoScientist

Not started. It is only worth attempting after a dataset and an Adaptive Data
result exist. If it is not feasible within the remaining time and the 150-credit
cap, the decision and the reason will be recorded here. No trained model will be
claimed unless one is actually produced and evaluated on held-out examples.

## Limitations

- Ten examples are enough to inspect content quality, not to make a general
  claim about learning outcomes.
- The dataset and any adapted output are not validated accessibility content and
  were not co-designed with disabled students in this build.
- Synthetic BKT evidence and Adaption content evidence answer different
  questions. Neither is real-world evidence that PLURAL improves disabled
  students' learning.
- No adapted content is used at runtime in the current build.
