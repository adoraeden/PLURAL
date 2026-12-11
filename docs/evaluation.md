# Evaluation

PLURAL has three kinds of evidence, and they answer different questions:

1. **Automated tests** — does the implementation behave as specified?
2. **Browser journey checks** — can a learner complete the whole journey in a
   real browser, including keyboard and fallback paths?
3. **A synthetic BKT experiment** — is the knowledge-tracing update plausible
   and better than a trivial baseline under a known simulation?

There is no claim of real-world learning gains. There has been no study with
students, disabled or otherwise.

## Automated tests

`backend/tests/` contains 47 passing tests:

| File | Coverage |
| --- | --- |
| `test_bkt.py` | BKT formulas, boundaries, invalid parameters, parameter overrides, and the synthetic comparison harness. |
| `test_content.py` | Five concepts, prerequisite DAG, lesson formats, unique IDs, answer keys, and follow-up separation. |
| `test_health.py` | Health endpoint and database status. |
| `test_learners.py` | Creation, validation, profile updates, safe preference values, unknown learners. |
| `test_attempts.py` | Server-side marking, batch submission, mastery upsert, mastery events, learner scoping, and answer-key secrecy. |
| `test_adaptive.py` | Rule selection, prerequisite priority, assignment reuse, completion idempotence, follow-up gating, progress shape, and cross-learner access. |

The frontend has a production TypeScript build and lint pass. Its behaviour is
checked in the browser rather than with a component-test framework, which keeps
the dependency surface small for a solo build.

## Browser journey checks

A complete run was performed in Chromium against the local frontend and API:

1. Onboarding created a learner, saved simplified format, 115% text, read-aloud,
   and voice answers.
2. Lessons switched between all three formats; the circuit diagram description
   and read-aloud control were present.
3. The assessment accepted keyboard answers for all 10 questions and showed an
   incomplete-answer alert with focus when submitting early.
4. Server marking returned 8/10, with voltage at 18% and the other four concepts
   at 87%.
5. The next-step page named the weak concept, quoted "2 of your 2 answers on it
   were incorrect", and offered a step-by-step activity.
6. The follow-up stayed locked until completion. Completing the activity unlocked
   one question; a correct answer moved voltage from 18% to 52%.
7. The progress page showed the new estimate, an 11-event timeline, and the
   completed support activity.
8. Voice answers were checked with a simulated recognition API: match, confirm,
   unmatched, retry, and the no-speech-API fallback all behaved as designed.

Lighthouse accessibility scored 100 on `/`, `/home`, `/assessment`, `/next-step`,
and `/progress`. Details and gaps are in `docs/accessibility.md`.

## BKT experiment

### What is being compared

1. **BKT** — the per-concept Bayesian Knowledge Tracing estimate, used online to predict whether
   the *next* response will be correct.
2. **Percentage-correct baseline** — a Laplace-smoothed running proportion,
   `(correct + 1) / (attempts + 2)`, using only that learner's history for the same concept.

Both models see exactly the same responses in the same order. Predictions are made **before** the
response is revealed.

## Reproduce

```powershell
backend\.venv\Scripts\python.exe experiments\bkt_simulation.py
```

The fixed seed (`20261211`) and full results are stored in
`experiments/results/bkt_simulation.json`.

## Simulation design

- 160 simulated learners × 5 concepts × 40 items = 32,000 predictions.
- Each learner-concept starts with latent mastery drawn from `P(L0)`.
- A mastered learner answers correctly with probability `1 - P(S)`.
- An unmastered learner answers correctly with probability `P(G)`.
- After each response, an unmastered learner transitions to mastery with probability `P(T)`.
- BKT uses the same parameter set: `P(L0)=0.25`, `P(T)=0.15`, `P(G)=0.25`, `P(S)=0.10`.
- Metrics: accuracy, Brier score (lower is better), log loss (lower is better).

## Results (synthetic, fixed seed)

| Model | Accuracy | Brier | Log loss |
| --- | ---: | ---: | ---: |
| BKT | 0.8452 | 0.1187 | 0.3922 |
| Percentage-correct baseline | 0.7939 | 0.1564 | 0.4877 |

Per-concept BKT Brier scores ranged from 0.1160 (simple circuits) to 0.1232 (voltage); the baseline
ranged from 0.1534 to 0.1654. BKT performed better on all three metrics in this simulation.

## Honest interpretation

- These learners are **simulated**. The simulation encodes the same assumptions as BKT, which
  favours BKT by construction. This is an engineering check, not independent evidence.
- The result does **not** show that PLURAL improves learning, and it says nothing about disabled
  students.
- The baseline is intentionally simple. Stronger baselines (for example logistic regression on
  recent responses) would be a fairer comparison in future work.
- Default parameters are demonstration priors, not fitted values. Per-concept overrides are
  configurable.
- Real use would require consent-appropriate educational data, a held-out protocol, and
  disability-inclusive co-design. None of that is claimed here.

## System-level limitations

- The journey checks were performed by the developer in one browser, not by a
  sample of learners. They show that the flow works, not that it teaches well.
- The rule thresholds (60% prerequisite, 50% low mastery, 75% consolidation) are
  design choices, not tuned values. They are visible constants so they can be
  challenged.
- The assessment has 10 questions across 5 concepts, so each concept's estimate
  starts from very little evidence. The interface says "estimated mastery" for
  that reason.
- There is no authentication, so learner IDs are bearer identifiers. The data is
  pseudonymous and non-sensitive by design.
- Automated accessibility scoring is not user testing. See
  `docs/accessibility.md` for the explicit gaps.

## Adaption experiment

Prepared, estimate pending. The dataset contains 10 reviewed examples across 5
concepts. No estimate has been requested, no run has happened, and no credits
have been spent. See `docs/adaption-experiment.md`; it will be updated with the
quote, run details, before/after examples, and actual credit consumption.
