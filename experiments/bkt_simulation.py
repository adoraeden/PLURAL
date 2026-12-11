"""Reproducible synthetic evaluation of BKT against a percentage-correct baseline.

This harness exists to validate the engineering and the update maths. The
learners are simulated. Results are NOT evidence that PLURAL improves learning
for disabled students or anyone else.

Run from the repository root:

    backend/.venv/Scripts/python.exe experiments/bkt_simulation.py
"""

from __future__ import annotations

import json
import math
import random
import sys
from dataclasses import asdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.services.bkt import BKTParameters, predict_correct, update  # noqa: E402

SEED = 20261211
N_LEARNERS = 160
N_ITEMS_PER_CONCEPT = 40
CONCEPTS = ["current", "voltage", "resistance", "ohms_law", "simple_circuits"]


def _log_loss(probability: float, outcome: int) -> float:
    probability = min(1.0 - 1e-12, max(1e-12, probability))
    return -(
        outcome * math.log(probability) + (1 - outcome) * math.log(1.0 - probability)
    )


def _metrics(predictions: list[float], outcomes: list[int]) -> dict[str, float]:
    if not predictions:
        raise ValueError("no predictions to score")

    pairs = list(zip(predictions, outcomes))
    accuracy = sum((p >= 0.5) == bool(y) for p, y in pairs) / len(pairs)
    brier = sum((p - y) ** 2 for p, y in pairs) / len(pairs)
    log_loss = sum(_log_loss(p, y) for p, y in pairs) / len(pairs)
    return {
        "accuracy": round(accuracy, 4),
        "brier": round(brier, 4),
        "log_loss": round(log_loss, 4),
    }


def simulate(
    params: BKTParameters = BKTParameters(),
    seed: int = SEED,
    n_learners: int = N_LEARNERS,
    n_items: int = N_ITEMS_PER_CONCEPT,
) -> dict[str, object]:
    """Simulate latent mastery, responses, and online next-response predictions."""
    rng = random.Random(seed)

    bkt_predictions: list[float] = []
    baseline_predictions: list[float] = []
    outcomes: list[int] = []
    per_concept: dict[str, dict[str, list[float]]] = {
        concept: {"bkt": [], "baseline": [], "outcomes": []} for concept in CONCEPTS
    }

    for _ in range(n_learners):
        for concept in CONCEPTS:
            mastered = rng.random() < params.p_l0
            mastery_estimate = params.p_l0
            attempts_before = 0
            correct_before = 0

            for _ in range(n_items):
                bkt_prediction = predict_correct(mastery_estimate, params)
                baseline_prediction = (correct_before + 1) / (attempts_before + 2)

                if mastered:
                    observed_correct = rng.random() >= params.p_s
                else:
                    observed_correct = rng.random() < params.p_g
                correct = 1 if observed_correct else 0

                bkt_predictions.append(bkt_prediction)
                baseline_predictions.append(baseline_prediction)
                outcomes.append(correct)
                per_concept[concept]["bkt"].append(bkt_prediction)
                per_concept[concept]["baseline"].append(baseline_prediction)
                per_concept[concept]["outcomes"].append(correct)

                attempts_before += 1
                correct_before += correct

                mastery_estimate = update(mastery_estimate, bool(correct), params)
                if not mastered and rng.random() < params.p_t:
                    mastered = True

    results: dict[str, object] = {
        "note": (
            "Synthetic demonstration data only. Not evidence of real-world "
            "learning gains and not derived from disabled students."
        ),
        "seed": seed,
        "n_learners": n_learners,
        "n_items_per_concept": n_items,
        "concepts": CONCEPTS,
        "parameters": asdict(params),
        "overall": {
            "bkt": _metrics(bkt_predictions, outcomes),
            "baseline": _metrics(baseline_predictions, outcomes),
        },
        "per_concept": {
            concept: {
                "bkt": _metrics(parts["bkt"], parts["outcomes"]),
                "baseline": _metrics(parts["baseline"], parts["outcomes"]),
            }
            for concept, parts in per_concept.items()
        },
        "n_predictions": len(outcomes),
    }
    return results


def main() -> None:
    results = simulate()
    output = ROOT / "experiments" / "results" / "bkt_simulation.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")

    overall = results["overall"]  # type: ignore[index]
    print("Synthetic BKT evaluation (not real learner data)")
    print(f"predictions: {results['n_predictions']}")
    print(f"{'model':<12}{'accuracy':>10}{'brier':>10}{'log_loss':>10}")
    for name in ("bkt", "baseline"):
        metrics = overall[name]  # type: ignore[index]
        print(
            f"{name:<12}{metrics['accuracy']:>10.4f}"
            f"{metrics['brier']:>10.4f}{metrics['log_loss']:>10.4f}"
        )
    print(f"wrote {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
