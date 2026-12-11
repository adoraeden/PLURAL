"""Tests for the BKT implementation.

Expected values are derived by hand from the standard equations in the
project specification, not copied from the implementation.
"""

import pytest

from app.services.bkt import (
    BKTParameters,
    posterior_mastery,
    predict_correct,
    update,
)

DEFAULT = BKTParameters()


def test_default_parameters_are_documented_priors() -> None:
    assert DEFAULT.p_l0 == pytest.approx(0.25)
    assert DEFAULT.p_t == pytest.approx(0.15)
    assert DEFAULT.p_g == pytest.approx(0.25)
    assert DEFAULT.p_s == pytest.approx(0.10)


def test_correct_posterior_matches_hand_calculation() -> None:
    # 0.25*0.90 / (0.25*0.90 + 0.75*0.25) = 0.225 / 0.4125
    assert posterior_mastery(0.25, True, DEFAULT) == pytest.approx(
        0.5454545454545454
    )


def test_incorrect_posterior_matches_hand_calculation() -> None:
    # 0.25*0.10 / (0.25*0.10 + 0.75*0.75) = 0.025 / 0.5875
    assert posterior_mastery(0.25, False, DEFAULT) == pytest.approx(
        0.0425531914893617
    )


def test_update_applies_learning_transition_after_correct() -> None:
    # 0.5454545454 + (1 - 0.5454545454) * 0.15
    assert update(0.25, True, DEFAULT) == pytest.approx(0.6136363636363636)


def test_update_applies_learning_transition_after_incorrect() -> None:
    # 0.0425531915 + (1 - 0.0425531915) * 0.15
    assert update(0.25, False, DEFAULT) == pytest.approx(0.1861702127659575)


def test_correct_answer_raises_mastery_from_default() -> None:
    assert update(0.25, True, DEFAULT) > 0.25


def test_incorrect_answer_lowers_mastery_from_default() -> None:
    assert update(0.25, False, DEFAULT) < 0.25


def test_mastery_stays_within_bounds_over_long_sequences() -> None:
    mastery = 0.5
    for _ in range(500):
        mastery = update(mastery, True, DEFAULT)
    assert 0.0 <= mastery <= 1.0

    mastery = 0.5
    for _ in range(500):
        mastery = update(mastery, False, DEFAULT)
    assert 0.0 <= mastery <= 1.0


def test_repeated_correct_answers_converge_towards_mastery() -> None:
    mastery = 0.25
    for _ in range(20):
        mastery = update(mastery, True, DEFAULT)
    assert mastery > 0.99


def test_predict_correct_matches_hand_calculation() -> None:
    # 0.25*0.90 + 0.75*0.25 = 0.225 + 0.1875
    assert predict_correct(0.25, DEFAULT) == pytest.approx(0.4125)


def test_prediction_is_monotonic_in_mastery() -> None:
    values = [predict_correct(p, DEFAULT) for p in (0.0, 0.25, 0.5, 0.75, 1.0)]
    assert values == sorted(values)


@pytest.mark.parametrize("p_mastery", [-0.01, 1.01, float("nan")])
def test_invalid_mastery_is_rejected(p_mastery: float) -> None:
    with pytest.raises(ValueError):
        update(p_mastery, True, DEFAULT)


@pytest.mark.parametrize(
    "field,value",
    [
        ("p_l0", -0.1),
        ("p_t", 1.1),
        ("p_g", float("nan")),
        ("p_s", -1.0),
    ],
)
def test_invalid_parameters_are_rejected(field: str, value: float) -> None:
    with pytest.raises(ValueError):
        BKTParameters(**{field: value})


def test_non_boolean_observation_is_rejected() -> None:
    with pytest.raises(TypeError):
        posterior_mastery(0.5, 1, DEFAULT)  # type: ignore[arg-type]


def test_degenerate_parameters_do_not_divide_by_zero() -> None:
    params = BKTParameters(p_l0=0.5, p_t=0.0, p_g=0.0, p_s=0.0)
    # p = 1 and an incorrect response makes the observation impossible.
    assert posterior_mastery(1.0, False, params) == pytest.approx(1.0)
