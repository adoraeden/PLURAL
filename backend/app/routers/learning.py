"""Read APIs for concepts, lessons, and the electricity assessment."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..content import load_content
from ..db import get_db
from ..models import Concept, ConceptPrerequisite, Lesson, Question
from ..schemas import (
    AssessmentOut,
    ConceptOut,
    LessonDetailOut,
    LessonOut,
    LessonSummaryOut,
    QuestionOut,
)

router = APIRouter(prefix="/api", tags=["learning"])


def _concept_out(db: Session, concept: Concept) -> ConceptOut:
    prerequisites = list(
        db.scalars(
            select(ConceptPrerequisite.prerequisite_id).where(
                ConceptPrerequisite.concept_id == concept.id
            )
        )
    )
    return ConceptOut(
        id=concept.id,
        title=concept.title,
        summary=concept.summary,
        sort_order=concept.sort_order,
        prerequisites=prerequisites,
    )


@router.get("/concepts", response_model=list[ConceptOut])
def list_concepts(db: Session = Depends(get_db)) -> list[ConceptOut]:
    concepts = db.scalars(select(Concept).order_by(Concept.sort_order)).all()
    return [_concept_out(db, concept) for concept in concepts]


@router.get("/lessons", response_model=list[LessonSummaryOut])
def list_lessons(db: Session = Depends(get_db)) -> list[LessonSummaryOut]:
    rows = db.execute(
        select(Lesson, Concept)
        .join(Concept, Lesson.concept_id == Concept.id)
        .order_by(Concept.sort_order)
    ).all()
    return [
        LessonSummaryOut(
            id=lesson.id,
            concept_id=concept.id,
            concept_title=concept.title,
            title=lesson.title,
        )
        for lesson, concept in rows
    ]


@router.get("/lessons/{concept_id}", response_model=LessonDetailOut)
def get_lesson(
    concept_id: str, db: Session = Depends(get_db)
) -> LessonDetailOut:
    concept = db.get(Concept, concept_id)
    if concept is None:
        raise HTTPException(status_code=404, detail="Concept not found")

    lesson = db.scalar(select(Lesson).where(Lesson.concept_id == concept_id))
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")

    return LessonDetailOut(
        concept=_concept_out(db, concept),
        lesson=LessonOut(
            id=lesson.id,
            concept_id=lesson.concept_id,
            title=lesson.title,
            content=lesson.content,
        ),
    )


@router.get("/assessments/electricity", response_model=AssessmentOut)
def get_electricity_assessment(db: Session = Depends(get_db)) -> AssessmentOut:
    content = load_content()
    concepts = db.scalars(select(Concept).order_by(Concept.sort_order)).all()
    questions = db.scalars(
        select(Question)
        .join(Concept, Question.concept_id == Concept.id)
        .where(Question.purpose == "assessment")
        .order_by(Concept.sort_order, Question.id)
    ).all()

    return AssessmentOut(
        subject=content.subject,
        title=content.title,
        instructions=content.instructions,
        concepts=[_concept_out(db, concept) for concept in concepts],
        questions=[
            QuestionOut(
                id=question.id,
                concept_id=question.concept_id,
                prompt=question.prompt,
                options=question.options,
                difficulty=question.difficulty,
            )
            for question in questions
        ],
    )
