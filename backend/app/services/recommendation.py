"""Transparent, rule-based next-step selection.

Every recommendation names the rule that fired and the numbers behind it.
There is no hidden model here: BKT estimates mastery, and these rules choose a
review activity from the mastery estimate and the prerequisite graph.
"""

from __future__ import annotations

from collections import Counter
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Attempt, Concept, ConceptPrerequisite, MasteryEstimate
from .mastery import params_for

PREREQUISITE_THRESHOLD = 0.60
LOW_MASTERY_THRESHOLD = 0.50
CONSOLIDATE_THRESHOLD = 0.75


@dataclass(frozen=True)
class Recommendation:
    kind: str  # "assessment" or "intervention"
    rule_id: str
    reason: str
    concept_id: str | None
    intervention_id: str | None


def _pct(value: float) -> int:
    return round(value * 100)


def _mastery_map(
    db: Session, concepts: list[Concept], learner_id: str
) -> dict[str, float]:
    estimates = {
        estimate.concept_id: estimate.p_mastery
        for estimate in db.scalars(
            select(MasteryEstimate).where(
                MasteryEstimate.learner_id == learner_id
            )
        )
    }
    return {
        concept.id: estimates.get(concept.id, params_for(concept).p_l0)
        for concept in concepts
    }


def decide(db: Session, learner_id: str) -> Recommendation:
    """Choose the next step for a learner from mastery and prerequisites."""
    concepts = list(db.scalars(select(Concept).order_by(Concept.sort_order)))
    if not concepts:
        raise ValueError("no concepts are seeded")

    mastery = _mastery_map(db, concepts, learner_id)
    titles = {concept.id: concept.title for concept in concepts}
    assessed = [
        concept
        for concept in concepts
        if db.get(MasteryEstimate, (learner_id, concept.id)) is not None
    ]

    if not assessed:
        return Recommendation(
            kind="assessment",
            rule_id="start_assessment",
            reason=(
                "No concept has been assessed yet. A short assessment gives "
                "Bayesian Knowledge Tracing its first evidence, and then PLURAL "
                "can choose a next step from your answers."
            ),
            concept_id=None,
            intervention_id=None,
        )

    weakest = min(assessed, key=lambda concept: mastery[concept.id])
    p = mastery[weakest.id]

    attempts = list(
        db.scalars(select(Attempt).where(Attempt.learner_id == learner_id))
    )
    attempt_counts = Counter(attempt.concept_id for attempt in attempts)
    incorrect_counts = Counter(
        attempt.concept_id for attempt in attempts if not attempt.is_correct
    )

    prerequisite_ids = list(
        db.scalars(
            select(ConceptPrerequisite.prerequisite_id).where(
                ConceptPrerequisite.concept_id == weakest.id
            )
        )
    )
    weak_prerequisites = sorted(
        (pid for pid in prerequisite_ids if mastery.get(pid, 1.0) < PREREQUISITE_THRESHOLD),
        key=lambda pid: mastery.get(pid, 1.0),
    )

    if weak_prerequisites:
        prerequisite_id = weak_prerequisites[0]
        return Recommendation(
            kind="intervention",
            rule_id="missing_prerequisite",
            reason=(
                f"{titles[weakest.id]} is your lowest assessed concept at "
                f"{_pct(p)}%. Its foundation concept "
                f"{titles[prerequisite_id]} is at "
                f"{_pct(mastery.get(prerequisite_id, 0.0))}%, so building that "
                "prerequisite first is the clearest next step."
            ),
            concept_id=weakest.id,
            intervention_id=f"int-{weakest.id}-prereq-{prerequisite_id}",
        )

    if p < LOW_MASTERY_THRESHOLD and incorrect_counts[weakest.id] >= 2:
        return Recommendation(
            kind="intervention",
            rule_id="repeated_errors",
            reason=(
                f"{titles[weakest.id]} is your lowest assessed concept at "
                f"{_pct(p)}%. {incorrect_counts[weakest.id]} of your "
                f"{attempt_counts[weakest.id]} answers on it were incorrect, "
                "so a step-by-step walkthrough is the next step."
            ),
            concept_id=weakest.id,
            intervention_id=f"int-{weakest.id}-steps",
        )

    if p < LOW_MASTERY_THRESHOLD:
        return Recommendation(
            kind="intervention",
            rule_id="low_mastery",
            reason=(
                f"{titles[weakest.id]} is your lowest assessed concept at "
                f"{_pct(p)}%. A simplified explanation is the next step before "
                "trying more questions."
            ),
            concept_id=weakest.id,
            intervention_id=f"int-{weakest.id}-simplified",
        )

    if p < CONSOLIDATE_THRESHOLD:
        return Recommendation(
            kind="intervention",
            rule_id="consolidate",
            reason=(
                f"{titles[weakest.id]} is your lowest assessed concept at "
                f"{_pct(p)}%. Revisiting the steps should consolidate the idea "
                "before a harder question."
            ),
            concept_id=weakest.id,
            intervention_id=f"int-{weakest.id}-steps",
        )

    return Recommendation(
        kind="intervention",
        rule_id="enrichment",
        reason=(
            f"Every assessed concept is at or above the consolidation "
            f"threshold. {titles[weakest.id]} is the lowest at {_pct(p)}%, so a "
            "challenge question extends the strongest next step."
        ),
        concept_id=weakest.id,
        intervention_id=f"int-{weakest.id}-enrichment",
    )
