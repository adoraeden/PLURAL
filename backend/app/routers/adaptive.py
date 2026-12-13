"""Recommendation, intervention completion, follow-up, and progress."""

from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import (
    Concept,
    ConceptPrerequisite,
    Intervention,
    InterventionAssignment,
    Learner,
    MasteryEvent,
    Question,
    utcnow,
)
from ..schemas import (
    AssignmentOut,
    ConceptOut,
    FollowUpOut,
    InterventionOut,
    MasteryEventOut,
    ProgressOut,
    QuestionOut,
    RecommendationOut,
)
from ..services.mastery import mastery_list
from ..services.recommendation import decide

router = APIRouter(prefix="/api/learners", tags=["adaptive"])


def _require_learner(db: Session, learner_id: str) -> Learner:
    learner = db.get(Learner, learner_id)
    if learner is None:
        raise HTTPException(status_code=404, detail="Learner not found")
    return learner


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


def _assignment_out(db: Session, assignment: InterventionAssignment) -> AssignmentOut:
    intervention = db.get(Intervention, assignment.intervention_id)
    concept = db.get(Concept, assignment.concept_id)
    if intervention is None or concept is None:
        raise HTTPException(
            status_code=500, detail="Assignment references missing content"
        )
    return AssignmentOut(
        id=assignment.id,
        concept_id=concept.id,
        concept_title=concept.title,
        rule_id=assignment.rule_id,
        reason=assignment.reason,
        intervention=InterventionOut(
            id=intervention.id,
            kind=intervention.kind,
            title=intervention.title,
            content=intervention.content,
        ),
        assigned_at=assignment.assigned_at,
        completed_at=assignment.completed_at,
    )


def _assignment_for(
    db: Session, learner_id: str, assignment_id: str
) -> InterventionAssignment:
    assignment = db.get(InterventionAssignment, assignment_id)
    if assignment is None or assignment.learner_id != learner_id:
        raise HTTPException(status_code=404, detail="Intervention not found")
    return assignment


@router.post(
    "/{learner_id}/recommendation", response_model=RecommendationOut
)
def create_recommendation(
    learner_id: str, db: Session = Depends(get_db)
) -> RecommendationOut:
    """Return the current next step, reusing an open matching assignment."""
    _require_learner(db, learner_id)
    decision = decide(db, learner_id)

    if decision.kind == "assessment" or decision.concept_id is None:
        return RecommendationOut(
            kind="assessment",
            rule_id=decision.rule_id,
            reason=decision.reason,
            concept=None,
            p_mastery=None,
            assignment=None,
        )

    concept = db.get(Concept, decision.concept_id)
    if concept is None:
        raise HTTPException(status_code=500, detail="Recommendation has no concept")

    assignment = db.scalar(
        select(InterventionAssignment)
        .where(
            InterventionAssignment.learner_id == learner_id,
            InterventionAssignment.concept_id == concept.id,
            InterventionAssignment.rule_id == decision.rule_id,
            InterventionAssignment.completed_at.is_(None),
        )
        .order_by(InterventionAssignment.assigned_at.desc())
    )

    if assignment is None:
        if decision.intervention_id is None:
            raise HTTPException(
                status_code=500, detail="Recommendation has no intervention"
            )
        intervention = db.get(Intervention, decision.intervention_id)
        if intervention is None:
            raise HTTPException(
                status_code=500, detail="Intervention content is missing"
            )
        assignment = InterventionAssignment(
            id=uuid4().hex,
            learner_id=learner_id,
            concept_id=concept.id,
            intervention_id=intervention.id,
            rule_id=decision.rule_id,
            reason=decision.reason,
        )
        db.add(assignment)
        db.commit()
        db.refresh(assignment)

    mastery = next(
        (
            item.p_mastery
            for item in mastery_list(db, learner_id)
            if item.concept_id == concept.id
        ),
        None,
    )

    return RecommendationOut(
        kind="intervention",
        rule_id=decision.rule_id,
        reason=decision.reason,
        concept=_concept_out(db, concept),
        p_mastery=mastery,
        assignment=_assignment_out(db, assignment),
    )


@router.get(
    "/{learner_id}/interventions/{assignment_id}",
    response_model=AssignmentOut,
)
def get_intervention(
    learner_id: str, assignment_id: str, db: Session = Depends(get_db)
) -> AssignmentOut:
    _require_learner(db, learner_id)
    return _assignment_out(db, _assignment_for(db, learner_id, assignment_id))


@router.patch(
    "/{learner_id}/interventions/{assignment_id}/complete",
    response_model=AssignmentOut,
)
def complete_intervention(
    learner_id: str, assignment_id: str, db: Session = Depends(get_db)
) -> AssignmentOut:
    _require_learner(db, learner_id)
    assignment = _assignment_for(db, learner_id, assignment_id)
    if assignment.completed_at is None:
        assignment.completed_at = utcnow()
        db.commit()
        db.refresh(assignment)
    return _assignment_out(db, assignment)


@router.get(
    "/{learner_id}/interventions/{assignment_id}/follow-up",
    response_model=FollowUpOut,
)
def get_follow_up(
    learner_id: str, assignment_id: str, db: Session = Depends(get_db)
) -> FollowUpOut:
    _require_learner(db, learner_id)
    assignment = _assignment_for(db, learner_id, assignment_id)
    if assignment.completed_at is None:
        raise HTTPException(
            status_code=409,
            detail="Complete the intervention before the follow-up question.",
        )

    concept = db.get(Concept, assignment.concept_id)
    if concept is None:
        raise HTTPException(status_code=500, detail="Assignment has no concept")

    question = db.scalar(
        select(Question).where(
            Question.concept_id == assignment.concept_id,
            Question.purpose == "follow_up",
        )
    )
    if question is None:
        raise HTTPException(status_code=404, detail="Follow-up question not found")

    return FollowUpOut(
        assignment=_assignment_out(db, assignment),
        concept=_concept_out(db, concept),
        question=QuestionOut(
            id=question.id,
            concept_id=question.concept_id,
            prompt=question.prompt,
            options=question.options,
            difficulty=question.difficulty,
        ),
    )


@router.get("/{learner_id}/progress", response_model=ProgressOut)
def get_progress(
    learner_id: str, db: Session = Depends(get_db)
) -> ProgressOut:
    """Return mastery, the recent mastery timeline, and interventions."""
    _require_learner(db, learner_id)

    concepts = {
        concept.id: concept
        for concept in db.scalars(select(Concept).order_by(Concept.sort_order))
    }
    events = db.scalars(
        select(MasteryEvent)
        .where(MasteryEvent.learner_id == learner_id)
        .order_by(MasteryEvent.created_at.desc(), MasteryEvent.id.desc())
        .limit(50)
    ).all()
    assignments = db.scalars(
        select(InterventionAssignment)
        .where(InterventionAssignment.learner_id == learner_id)
        .order_by(InterventionAssignment.assigned_at.desc())
        .limit(20)
    ).all()

    return ProgressOut(
        mastery=mastery_list(db, learner_id),
        events=[
            MasteryEventOut(
                id=event.id,
                concept_id=event.concept_id,
                concept_title=concepts[event.concept_id].title
                if event.concept_id in concepts
                else event.concept_id,
                p_mastery=round(event.p_mastery, 6),
                is_correct=event.is_correct,
                created_at=event.created_at,
            )
            for event in events
        ],
        interventions=[_assignment_out(db, assignment) for assignment in assignments],
    )
