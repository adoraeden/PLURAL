"""Pydantic schemas for API responses and seeded content."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class HealthOut(BaseModel):
    status: str
    version: str
    database: str


class ProfileUpdate(BaseModel):
    """Learner display name and voluntary presentation preferences."""

    display_name: str | None = Field(default=None, max_length=80)
    text_scale: Literal[100, 115, 130] | None = None
    high_contrast: bool | None = None
    reduced_motion: bool | None = None
    read_aloud: bool | None = None
    preferred_explanation: Literal["structured", "simplified", "steps"] | None = None
    response_mode: Literal["select", "voice"] | None = None


class AccessibilityProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    text_scale: int
    high_contrast: bool
    reduced_motion: bool
    read_aloud: bool
    preferred_explanation: str
    response_mode: str


class LearnerCreate(BaseModel):
    display_name: str | None = Field(default=None, max_length=80)


class LearnerOut(BaseModel):
    id: str
    display_name: str | None
    created_at: datetime
    profile: AccessibilityProfileOut


class ConceptOut(BaseModel):
    id: str
    title: str
    summary: str
    sort_order: int
    prerequisites: list[str]


class LessonOut(BaseModel):
    id: str
    concept_id: str
    title: str
    content: dict[str, Any]


class LessonSummaryOut(BaseModel):
    id: str
    concept_id: str
    concept_title: str
    title: str


class LessonDetailOut(BaseModel):
    concept: ConceptOut
    lesson: LessonOut


class OptionOut(BaseModel):
    id: str
    text: str


class QuestionOut(BaseModel):
    id: str
    concept_id: str
    prompt: str
    options: list[OptionOut]
    difficulty: str


class AssessmentOut(BaseModel):
    subject: str
    title: str
    instructions: str
    concepts: list[ConceptOut]
    questions: list[QuestionOut]


# --- Attempts and mastery ----------------------------------------------------


class AttemptCreate(BaseModel):
    learner_id: str = Field(min_length=1, max_length=64)
    question_id: str = Field(min_length=1, max_length=64)
    selected_option_id: str = Field(min_length=1, max_length=8)
    response_mode: Literal["select", "voice"] = "select"


class AssessmentAnswer(BaseModel):
    question_id: str = Field(min_length=1, max_length=64)
    selected_option_id: str = Field(min_length=1, max_length=8)


class AssessmentSubmit(BaseModel):
    learner_id: str = Field(min_length=1, max_length=64)
    response_mode: Literal["select", "voice"] = "select"
    answers: list[AssessmentAnswer] = Field(min_length=1, max_length=50)

    @model_validator(mode="after")
    def validate_unique_questions(self) -> AssessmentSubmit:
        ids = [answer.question_id for answer in self.answers]
        if len(ids) != len(set(ids)):
            raise ValueError("each question can only be answered once per submission")
        return self


class AttemptFeedback(BaseModel):
    question_id: str
    concept_id: str
    selected_option_id: str
    correct_option_id: str
    is_correct: bool
    explanation: str
    previous_mastery: float
    p_mastery: float


class MasteryOut(BaseModel):
    concept_id: str
    title: str
    p_mastery: float
    attempts_count: int
    assessed: bool


class AssessmentSubmitOut(BaseModel):
    results: list[AttemptFeedback]
    mastery: list[MasteryOut]


# --- Recommendations, interventions, and progress ---------------------------


class InterventionOut(BaseModel):
    id: str
    kind: str
    title: str
    content: dict[str, Any]


class AssignmentOut(BaseModel):
    id: str
    concept_id: str
    concept_title: str
    rule_id: str
    reason: str
    intervention: InterventionOut
    assigned_at: datetime
    completed_at: datetime | None


class RecommendationOut(BaseModel):
    kind: Literal["assessment", "intervention"]
    rule_id: str
    reason: str
    concept: ConceptOut | None
    p_mastery: float | None
    assignment: AssignmentOut | None


class FollowUpOut(BaseModel):
    assignment: AssignmentOut
    concept: ConceptOut
    question: QuestionOut


class MasteryEventOut(BaseModel):
    id: str
    concept_id: str
    concept_title: str
    p_mastery: float
    is_correct: bool
    created_at: datetime


class ProgressOut(BaseModel):
    mastery: list[MasteryOut]
    events: list[MasteryEventOut]
    interventions: list[AssignmentOut]


# --- Seed content validation -------------------------------------------------


class OptionSeed(BaseModel):
    id: str = Field(min_length=1, max_length=8)
    text: str = Field(min_length=1, max_length=300)


class QuestionSeed(BaseModel):
    id: str
    concept_id: str | None = None
    prompt: str
    options: list[OptionSeed]
    correct_option_id: str
    explanation: str
    difficulty: Literal["easy", "medium", "challenge"] = "medium"

    @model_validator(mode="after")
    def validate_options(self) -> QuestionSeed:
        ids = [option.id for option in self.options]
        if len(ids) < 2:
            raise ValueError("a question needs at least two options")
        if len(ids) != len(set(ids)):
            raise ValueError("option ids must be unique")
        if self.correct_option_id not in ids:
            raise ValueError("correct_option_id must match an option")
        return self


class DiagramSeed(BaseModel):
    title: str
    description: str = Field(min_length=40)


class LessonSeed(BaseModel):
    id: str
    title: str
    structured: str
    simplified: str
    steps: list[str] = Field(min_length=2)
    key_points: list[str] = Field(min_length=2)
    diagram: DiagramSeed | None = None


class ConceptSeed(BaseModel):
    id: str
    title: str
    summary: str
    sort_order: int
    prerequisites: list[str]
    lesson: LessonSeed
    questions: list[QuestionSeed]
    follow_up: QuestionSeed
    challenge: str


class ElectricityContent(BaseModel):
    subject: str
    title: str
    instructions: str
    concepts: list[ConceptSeed]

    @model_validator(mode="after")
    def validate_graph(self) -> ElectricityContent:
        ids = [concept.id for concept in self.concepts]
        if len(ids) != len(set(ids)):
            raise ValueError("concept ids must be unique")
        known = set(ids)
        for concept in self.concepts:
            unknown = set(concept.prerequisites) - known
            if unknown:
                raise ValueError(
                    f"{concept.id} has unknown prerequisites: {sorted(unknown)}"
                )
            if concept.id in concept.prerequisites:
                raise ValueError(f"{concept.id} cannot require itself")
            for question in concept.questions:
                question.concept_id = concept.id
            concept.follow_up.concept_id = concept.id
        return self
