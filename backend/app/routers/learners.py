"""Learner profiles and voluntary support preferences.

PLURAL never asks for a diagnosis. This router stores a display name and
presentation preferences only.
"""

from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AccessibilityProfile, Learner
from ..schemas import LearnerCreate, LearnerOut, ProfileUpdate

router = APIRouter(prefix="/api/learners", tags=["learners"])


def _learner_out(learner: Learner, profile: AccessibilityProfile) -> LearnerOut:
    return LearnerOut(
        id=learner.id,
        display_name=learner.display_name,
        created_at=learner.created_at,
        profile=profile,
    )


@router.post("", response_model=LearnerOut, status_code=201)
def create_learner(
    payload: LearnerCreate, db: Session = Depends(get_db)
) -> LearnerOut:
    display_name = (payload.display_name or "").strip() or None
    learner = Learner(id=uuid4().hex, display_name=display_name)
    profile = AccessibilityProfile(learner_id=learner.id)
    db.add_all([learner, profile])
    db.commit()
    db.refresh(learner)
    db.refresh(profile)
    return _learner_out(learner, profile)


@router.get("/{learner_id}", response_model=LearnerOut)
def get_learner(learner_id: str, db: Session = Depends(get_db)) -> LearnerOut:
    learner = db.get(Learner, learner_id)
    if learner is None:
        raise HTTPException(status_code=404, detail="Learner not found")
    profile = db.get(AccessibilityProfile, learner_id)
    if profile is None:
        profile = AccessibilityProfile(learner_id=learner_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return _learner_out(learner, profile)


@router.patch("/{learner_id}/profile", response_model=LearnerOut)
def update_profile(
    learner_id: str, payload: ProfileUpdate, db: Session = Depends(get_db)
) -> LearnerOut:
    learner = db.get(Learner, learner_id)
    if learner is None:
        raise HTTPException(status_code=404, detail="Learner not found")

    profile = db.get(AccessibilityProfile, learner_id)
    if profile is None:
        profile = AccessibilityProfile(learner_id=learner_id)
        db.add(profile)

    updates = payload.model_dump(exclude_unset=True, exclude_none=True)
    display_name = updates.pop("display_name", None)
    if display_name is not None:
        learner.display_name = display_name.strip() or None
    for field, value in updates.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return _learner_out(learner, profile)
