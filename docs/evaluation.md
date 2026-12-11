# BKT evaluation

## What is being compared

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
