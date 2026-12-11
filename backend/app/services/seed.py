"""Idempotent seeding of the electricity curriculum."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..content import load_content
from ..models import (
    Concept,
    ConceptPrerequisite,
    Intervention,
    Lesson,
    Question,
)


def seed_content(db: Session) -> bool:
    """Insert the seeded curriculum when the database is empty.

    Returns ``True`` when content was inserted, ``False`` when it already
    existed. The operation is intentionally all-or-nothing.
    """
    existing = db.scalar(select(func.count()).select_from(Concept))
    if existing:
        return False

    content = load_content()
    concepts = {seed.id: seed for seed in content.concepts}

    for seed in content.concepts:
        db.add(
            Concept(
                id=seed.id,
                title=seed.title,
                summary=seed.summary,
                sort_order=seed.sort_order,
                bkt_params=None,
            )
        )
    db.flush()

    for seed in content.concepts:
        for prerequisite_id in seed.prerequisites:
            db.add(
                ConceptPrerequisite(
                    concept_id=seed.id, prerequisite_id=prerequisite_id
                )
            )

    for seed in content.concepts:
        db.add(
            Lesson(
                id=seed.lesson.id,
                concept_id=seed.id,
                title=seed.lesson.title,
                content=seed.lesson.model_dump(exclude_none=True),
            )
        )

        for question in seed.questions:
            db.add(
                Question(
                    id=question.id,
                    concept_id=seed.id,
                    prompt=question.prompt,
                    options=[option.model_dump() for option in question.options],
                    correct_option_id=question.correct_option_id,
                    explanation=question.explanation,
                    difficulty=question.difficulty,
                    purpose="assessment",
                )
            )

        follow_up = seed.follow_up
        db.add(
            Question(
                id=follow_up.id,
                concept_id=seed.id,
                prompt=follow_up.prompt,
                options=[option.model_dump() for option in follow_up.options],
                correct_option_id=follow_up.correct_option_id,
                explanation=follow_up.explanation,
                difficulty=follow_up.difficulty,
                purpose="follow_up",
            )
        )

        db.add(
            Intervention(
                id=f"int-{seed.id}-simplified",
                concept_id=seed.id,
                kind="simplified",
                title=f"A simpler view of {seed.title.lower()}",
                content={
                    "body": seed.lesson.simplified,
                    "key_points": seed.lesson.key_points,
                },
            )
        )
        db.add(
            Intervention(
                id=f"int-{seed.id}-steps",
                concept_id=seed.id,
                kind="steps",
                title=f"Step by step: {seed.title.lower()}",
                content={"steps": seed.lesson.steps},
            )
        )
        db.add(
            Intervention(
                id=f"int-{seed.id}-enrichment",
                concept_id=seed.id,
                kind="enrichment",
                title=f"Go further: {seed.title.lower()}",
                content={"body": seed.challenge},
            )
        )

        for prerequisite_id in seed.prerequisites:
            prerequisite = concepts[prerequisite_id]
            db.add(
                Intervention(
                    id=f"int-{seed.id}-prereq-{prerequisite_id}",
                    concept_id=seed.id,
                    kind="prerequisite",
                    title=f"Build the foundation: {prerequisite.title.lower()}",
                    content={
                        "concept_id": prerequisite_id,
                        "title": prerequisite.title,
                        "summary": prerequisite.summary,
                        "body": prerequisite.lesson.simplified,
                    },
                )
            )

    db.commit()
    return True
