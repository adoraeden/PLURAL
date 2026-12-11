"""Apply assessment attempts to per-concept mastery estimates.

This service is the only place that writes mastery. It keeps the BKT maths in
``bkt.py`` independent, and turns a stored attempt into an updated estimate
plus an auditable mastery event.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Attempt, Concept, MasteryEstimate, MasteryEvent
from ..schemas import MasteryOut
from . import bkt


def params_for(concept: Concept) -> bkt.BKTParameters:
    """Return the concept's BKT parameters, falling back to the priors.

    ``concept.bkt_params`` is an optional JSON override so a concept can be
    tuned without changing code. Invalid values raise loudly rather than being
    silently ignored.
    """
    raw: dict[str, Any] = concept.bkt_params or {}
    defaults = bkt.BKTParameters()
    return bkt.BKTParameters(
        p_l0=raw.get("p_l0", defaults.p_l0),
        p_t=raw.get("p_t", defaults.p_t),
        p_g=raw.get("p_g", defaults.p_g),
        p_s=raw.get("p_s", defaults.p_s),
    )


@dataclass(frozen=True)
class MasteryChange:
    concept_id: str
    previous: float
    current: float
    attempts_count: int


def current_mastery(db: Session, learner_id: str, concept_id: str) -> float:
    """Return the stored estimate, or the concept's initial prior."""
    estimate = db.get(MasteryEstimate, (learner_id, concept_id))
    if estimate is not None:
        return estimate.p_mastery

    concept = db.get(Concept, concept_id)
    if concept is None:
        raise ValueError(f"unknown concept: {concept_id}")
    return params_for(concept).p_l0


def mastery_list(db: Session, learner_id: str) -> list[MasteryOut]:
    """Return every concept's estimate, including untouched concepts."""
    concepts = db.scalars(select(Concept).order_by(Concept.sort_order)).all()
    estimates = {
        estimate.concept_id: estimate
        for estimate in db.scalars(
            select(MasteryEstimate).where(
                MasteryEstimate.learner_id == learner_id
            )
        )
    }

    result: list[MasteryOut] = []
    for concept in concepts:
        estimate = estimates.get(concept.id)
        result.append(
            MasteryOut(
                concept_id=concept.id,
                title=concept.title,
                p_mastery=round(
                    estimate.p_mastery
                    if estimate is not None
                    else current_mastery(db, learner_id, concept.id),
                    6,
                ),
                attempts_count=estimate.attempts_count if estimate else 0,
                assessed=estimate is not None,
            )
        )
    return result


def record_attempt(
    db: Session,
    *,
    learner_id: str,
    concept: Concept,
    question_id: str,
    selected_option_id: str,
    is_correct: bool,
    response_mode: str,
    attempt_id: str,
) -> tuple[Attempt, MasteryChange]:
    """Persist one attempt and the resulting mastery update.

    The caller is responsible for committing the session.
    """
    params = params_for(concept)
    estimate = db.get(MasteryEstimate, (learner_id, concept.id))
    previous = estimate.p_mastery if estimate is not None else params.p_l0
    next_mastery = bkt.update(previous, is_correct, params)

    attempt = Attempt(
        id=attempt_id,
        learner_id=learner_id,
        question_id=question_id,
        concept_id=concept.id,
        selected_option_id=selected_option_id,
        is_correct=is_correct,
        response_mode=response_mode,
    )
    db.add(attempt)

    if estimate is None:
        estimate = MasteryEstimate(
            learner_id=learner_id,
            concept_id=concept.id,
            p_mastery=next_mastery,
            attempts_count=1,
        )
        db.add(estimate)
        # Flush so a second answer for the same concept in one batch finds
        # this row instead of creating a duplicate.
        db.flush()
    else:
        estimate.p_mastery = next_mastery
        estimate.attempts_count += 1

    db.add(
        MasteryEvent(
            id=f"{attempt_id}-m",
            learner_id=learner_id,
            concept_id=concept.id,
            p_mastery=next_mastery,
            is_correct=is_correct,
            attempt_id=attempt_id,
        )
    )

    return attempt, MasteryChange(
        concept_id=concept.id,
        previous=previous,
        current=next_mastery,
        attempts_count=estimate.attempts_count,
    )
