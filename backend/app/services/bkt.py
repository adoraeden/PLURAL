"""Bayesian Knowledge Tracing (BKT).

A small, dependency-free implementation of the standard four-parameter BKT
update. It is deliberately separated from the web layer so the maths can be
tested and reproduced on its own.

Important: the default parameters are demonstration priors. They were not
learned from disabled students or from any real learner population.
"""

from __future__ import annotations

from dataclasses import dataclass

PROBABILITY_TOLERANCE = 1e-9


def _validate_probability(name: str, value: float) -> float:
    """Return ``value`` as a float, raising if it is not a probability."""
    try:
        value = float(value)
    except (TypeError, ValueError) as exc:  # pragma: no cover - defensive
        raise TypeError(f"{name} must be a number, got {value!r}") from exc

    # NaN fails the comparison, so it is rejected here as well.
    if not 0.0 <= value <= 1.0:
        raise ValueError(f"{name} must be between 0 and 1, got {value!r}")
    return value


def _clamp(value: float) -> float:
    return min(1.0, max(0.0, value))


@dataclass(frozen=True)
class BKTParameters:
    """The four conventional BKT parameters.

    ``p_l0`` initial mastery probability
    ``p_t``   probability of learning after an opportunity
    ``p_g``   probability of a correct guess without mastery
    ``p_s``   probability of a slip despite mastery
    """

    p_l0: float = 0.25
    p_t: float = 0.15
    p_g: float = 0.25
    p_s: float = 0.10

    def __post_init__(self) -> None:
        _validate_probability("p_l0", self.p_l0)
        _validate_probability("p_t", self.p_t)
        _validate_probability("p_g", self.p_g)
        _validate_probability("p_s", self.p_s)


def posterior_mastery(
    p_mastery: float,
    correct: bool,
    params: BKTParameters = BKTParameters(),
) -> float:
    """Probability of mastery after observing one response.

    This is the observation step only; it does not apply the learning
    transition. Use :func:`update` for the full BKT step.
    """
    p = _validate_probability("p_mastery", p_mastery)
    if not isinstance(correct, bool):
        raise TypeError("correct must be a bool")

    if correct:
        numerator = p * (1.0 - params.p_s)
        denominator = numerator + (1.0 - p) * params.p_g
    else:
        numerator = p * params.p_s
        denominator = numerator + (1.0 - p) * (1.0 - params.p_g)

    # Degenerate parameter sets (for example p_s = p_g = 0) can make the
    # evidence impossible. Keep the estimate unchanged rather than dividing
    # by zero.
    if denominator <= PROBABILITY_TOLERANCE:
        return _clamp(p)

    return _clamp(numerator / denominator)


def update(
    p_mastery: float,
    correct: bool,
    params: BKTParameters = BKTParameters(),
) -> float:
    """Full BKT step: posterior mastery, then the learning transition."""
    posterior = posterior_mastery(p_mastery, correct, params)
    next_mastery = posterior + (1.0 - posterior) * params.p_t
    return _clamp(next_mastery)


def predict_correct(
    p_mastery: float,
    params: BKTParameters = BKTParameters(),
) -> float:
    """Probability that the next response will be correct."""
    p = _validate_probability("p_mastery", p_mastery)
    return _clamp(p * (1.0 - params.p_s) + (1.0 - p) * params.p_g)
