"""Pydantic schemas for API responses and seeded content."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator


class HealthOut(BaseModel):
    status: str
    version: str
    database: str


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
        return self
