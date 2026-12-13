"""Attempt recording, batch assessment submission, and mastery reads.

The server owns correctness and mastery. The client sends a question and a
selected option; it never sends whether the answer was right.
"""

from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Concept, InterventionAssignment, Learner, Question
from ..schemas import (
    AssessmentSubmit,
    AssessmentSubmitOut,
    AttemptCreate,
    AttemptFeedback,
    MasteryOut,
)
from ..services.mastery import MasteryChange, mastery_list, record_attempt

router = APIRouter(prefix="/api", tags=["attempts"])


def _option_ids(question: Question) -> set[str]:
    return {str(option["id"]) for option in question.options}


def _validate_option(question: Question, selected_option_id: str) -> None:
    if selected_option_id not in _option_ids(question):
        raise HTTPException(
            status_code=422,
            detail=(
                f"Question {question.id} has no option "
                f"'{selected_option_id}'. Choose one of the listed options."
            ),
        )


def _validate_follow_up_eligibility(
    db: Session, learner_id: str, question: Question
) -> None:
    """Follow-up questions need a completed intervention for their concept."""
    if question.purpose != "follow_up":
        return

    completed_assignment = db.scalar(
        select(InterventionAssignment).where(
            InterventionAssignment.learner_id == learner_id,
            InterventionAssignment.concept_id == question.concept_id,
            InterventionAssignment.completed_at.is_not(None),
        )
    )
    if completed_assignment is None:
        raise HTTPException(
            status_code=409,
            detail="Complete the intervention before the follow-up question.",
        )


def _require_learner(db: Session, learner_id: str) -> Learner:
    learner = db.get(Learner, learner_id)
    if learner is None:
        raise HTTPException(status_code=404, detail="Learner not found")
    return learner


def _feedback(
    question: Question,
    selected_option_id: str,
    is_correct: bool,
    change: MasteryChange,
) -> AttemptFeedback:
    return AttemptFeedback(
        question_id=question.id,
        concept_id=question.concept_id,
        selected_option_id=selected_option_id,
        correct_option_id=question.correct_option_id,
        is_correct=is_correct,
        explanation=question.explanation,
        previous_mastery=round(change.previous, 6),
        p_mastery=round(change.current, 6),
    )


def _mastery_list(db: Session, learner_id: str) -> list[MasteryOut]:
    return mastery_list(db, learner_id)


@router.post("/attempts", response_model=AttemptFeedback, status_code=201)
def create_attempt(
    payload: AttemptCreate, db: Session = Depends(get_db)
) -> AttemptFeedback:
    """Record one answer, update mastery, and return immediate feedback."""
    _require_learner(db, payload.learner_id)

    question = db.get(Question, payload.question_id)
    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    concept = db.get(Concept, question.concept_id)
    if concept is None:
        raise HTTPException(status_code=500, detail="Question has no concept")

    _validate_option(question, payload.selected_option_id)
    _validate_follow_up_eligibility(db, payload.learner_id, question)
    is_correct = payload.selected_option_id == question.correct_option_id

    _, change = record_attempt(
        db,
        learner_id=payload.learner_id,
        concept=concept,
        question_id=question.id,
        selected_option_id=payload.selected_option_id,
        is_correct=is_correct,
        response_mode=payload.response_mode,
        attempt_id=uuid4().hex,
    )
    db.commit()

    feedback = _feedback(question, payload.selected_option_id, is_correct, change)
    return feedback


@router.post(
    "/assessments/electricity/submit", response_model=AssessmentSubmitOut
)
def submit_electricity_assessment(
    payload: AssessmentSubmit, db: Session = Depends(get_db)
) -> AssessmentSubmitOut:
    """Record a set of answers in order and return feedback plus mastery."""
    _require_learner(db, payload.learner_id)

    question_ids = [answer.question_id for answer in payload.answers]
    questions = {
        question.id: question
        for question in db.scalars(
            select(Question).where(Question.id.in_(question_ids))
        )
    }
    missing = [qid for qid in question_ids if qid not in questions]
    if missing:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown question(s): {', '.join(sorted(missing))}",
        )

    concepts: dict[str, Concept] = {}
    for question in questions.values():
        concept = db.get(Concept, question.concept_id)
        if concept is None:
            raise HTTPException(status_code=500, detail="Question has no concept")
        concepts[concept.id] = concept

    for answer in payload.answers:
        _validate_option(questions[answer.question_id], answer.selected_option_id)

    for answer in payload.answers:
        _validate_follow_up_eligibility(
            db, payload.learner_id, questions[answer.question_id]
        )

    results: list[AttemptFeedback] = []
    for answer in payload.answers:
        question = questions[answer.question_id]
        concept = concepts[question.concept_id]
        is_correct = answer.selected_option_id == question.correct_option_id

        _, change = record_attempt(
            db,
            learner_id=payload.learner_id,
            concept=concept,
            question_id=question.id,
            selected_option_id=answer.selected_option_id,
            is_correct=is_correct,
            response_mode=payload.response_mode,
            attempt_id=uuid4().hex,
        )

        feedback = _feedback(
            question, answer.selected_option_id, is_correct, change
        )
        results.append(feedback)

    db.commit()

    return AssessmentSubmitOut(
        results=results, mastery=_mastery_list(db, payload.learner_id)
    )


@router.get("/learners/{learner_id}/mastery", response_model=list[MasteryOut])
def get_mastery(learner_id: str, db: Session = Depends(get_db)) -> list[MasteryOut]:
    """Return every concept's current mastery estimate for a learner."""
    _require_learner(db, learner_id)
    return _mastery_list(db, learner_id)
