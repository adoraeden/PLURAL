"""Tests for the transparent recommendation and intervention loop."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.content import load_content


def _create_learner(client: TestClient) -> str:
    return client.post("/api/learners", json={"display_name": "Test"}).json()["id"]


def _correct_option(question_id: str) -> str:
    for concept in load_content().concepts:
        for question in concept.questions:
            if question.id == question_id:
                return question.correct_option_id
        if concept.follow_up.id == question_id:
            return concept.follow_up.correct_option_id
    raise LookupError(question_id)


def _wrong_option(question: dict) -> str:
    correct = _correct_option(question["id"])
    return next(
        option["id"] for option in question["options"] if option["id"] != correct
    )


def _assessment_questions(client: TestClient) -> list[dict]:
    return client.get("/api/assessments/electricity").json()["questions"]


def _submit_assessment(
    client: TestClient, learner_id: str, *, weak_concept: str | None
) -> None:
    """Answer every question, deliberately missing one concept if asked."""
    answers = []
    for question in _assessment_questions(client):
        if weak_concept and question["concept_id"] == weak_concept:
            selected = _wrong_option(question)
        else:
            selected = _correct_option(question["id"])
        answers.append(
            {"question_id": question["id"], "selected_option_id": selected}
        )

    response = client.post(
        "/api/assessments/electricity/submit",
        json={"learner_id": learner_id, "answers": answers},
    )
    assert response.status_code == 200


def test_recommendation_starts_with_assessment(client: TestClient) -> None:
    learner_id = _create_learner(client)

    response = client.post(f"/api/learners/{learner_id}/recommendation")

    assert response.status_code == 200
    payload = response.json()
    assert payload["kind"] == "assessment"
    assert payload["rule_id"] == "start_assessment"
    assert payload["assignment"] is None
    assert payload["concept"] is None
    assert "assessment" in payload["reason"].lower()


def test_single_incorrect_answer_does_not_trigger_repeated_error_rule(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    question = next(
        item for item in _assessment_questions(client)
        if item["concept_id"] == "current"
    )
    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": question["id"],
            "selected_option_id": _wrong_option(question),
        },
    )
    assert response.status_code == 201

    recommendation = client.post(
        f"/api/learners/{learner_id}/recommendation"
    )
    assert recommendation.status_code == 200
    payload = recommendation.json()
    assert payload["rule_id"] == "low_mastery"
    assert payload["assignment"]["intervention"]["kind"] == "simplified"
    assert "1 of your 1 answers" not in payload["reason"]


def test_repeated_errors_lead_to_a_steps_intervention_and_follow_up(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    _submit_assessment(client, learner_id, weak_concept="voltage")

    first = client.post(f"/api/learners/{learner_id}/recommendation")
    assert first.status_code == 200
    recommendation = first.json()
    assert recommendation["kind"] == "intervention"
    assert recommendation["rule_id"] == "repeated_errors"
    assert recommendation["concept"]["id"] == "voltage"
    assert recommendation["p_mastery"] < 0.5
    assert "Voltage" in recommendation["reason"]
    assert recommendation["assignment"]["intervention"]["kind"] == "steps"
    assert recommendation["assignment"]["completed_at"] is None
    assignment_id = recommendation["assignment"]["id"]

    # Asking again reuses the open assignment instead of duplicating it.
    second = client.post(f"/api/learners/{learner_id}/recommendation").json()
    assert second["assignment"]["id"] == assignment_id

    # The follow-up stays locked until the intervention is completed.
    blocked = client.get(
        f"/api/learners/{learner_id}/interventions/{assignment_id}/follow-up"
    )
    assert blocked.status_code == 409

    completed = client.patch(
        f"/api/learners/{learner_id}/interventions/{assignment_id}/complete"
    )
    assert completed.status_code == 200
    assert completed.json()["completed_at"] is not None

    # Completing twice is harmless.
    again = client.patch(
        f"/api/learners/{learner_id}/interventions/{assignment_id}/complete"
    )
    assert again.status_code == 200
    assert again.json()["completed_at"] == completed.json()["completed_at"]

    follow_up = client.get(
        f"/api/learners/{learner_id}/interventions/{assignment_id}/follow-up"
    )
    assert follow_up.status_code == 200
    payload = follow_up.json()
    assert payload["concept"]["id"] == "voltage"
    assert payload["question"]["id"] == "q-voltage-followup"
    assert "correct_option_id" not in payload["question"]
    assert "explanation" not in payload["question"]

    before = {
        item["concept_id"]: item["p_mastery"]
        for item in client.get(f"/api/learners/{learner_id}/mastery").json()
    }
    attempt = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": payload["question"]["id"],
            "selected_option_id": _correct_option(payload["question"]["id"]),
        },
    )
    assert attempt.status_code == 201
    assert attempt.json()["is_correct"] is True

    progress = client.get(f"/api/learners/{learner_id}/progress").json()
    mastery = {item["concept_id"]: item for item in progress["mastery"]}
    assert mastery["voltage"]["p_mastery"] > before["voltage"]
    assert mastery["voltage"]["attempts_count"] == 3
    assert progress["events"]
    assert progress["events"][0]["concept_id"] == "voltage"
    assert progress["events"][0]["is_correct"] is True
    assert progress["events"][0]["id"].endswith("-m")
    assert progress["interventions"][0]["id"] == assignment_id
    assert progress["interventions"][0]["completed_at"] is not None


def test_missing_prerequisite_is_recommended_first(client: TestClient) -> None:
    learner_id = _create_learner(client)

    # Only voltage is assessed. It is answered correctly, but its prerequisite
    # current has no evidence and still sits at the demonstration prior.
    voltage = [
        question
        for question in _assessment_questions(client)
        if question["concept_id"] == "voltage"
    ]
    answers = [
        {
            "question_id": question["id"],
            "selected_option_id": _correct_option(question["id"]),
        }
        for question in voltage
    ]
    submitted = client.post(
        "/api/assessments/electricity/submit",
        json={"learner_id": learner_id, "answers": answers},
    )
    assert submitted.status_code == 200

    recommendation = client.post(
        f"/api/learners/{learner_id}/recommendation"
    ).json()
    assert recommendation["rule_id"] == "missing_prerequisite"
    assert recommendation["concept"]["id"] == "voltage"
    assert (
        recommendation["assignment"]["intervention"]["id"]
        == "int-voltage-prereq-current"
    )
    assert "foundation concept" in recommendation["reason"]
    assert "Electric current" in recommendation["reason"]


def test_intervention_access_is_scoped_to_the_learner(client: TestClient) -> None:
    owner = _create_learner(client)
    _submit_assessment(client, owner, weak_concept="resistance")
    assignment_id = client.post(
        f"/api/learners/{owner}/recommendation"
    ).json()["assignment"]["id"]

    stranger = _create_learner(client)

    assert (
        client.get(
            f"/api/learners/{stranger}/interventions/{assignment_id}"
        ).status_code
        == 404
    )
    assert (
        client.patch(
            f"/api/learners/{stranger}/interventions/{assignment_id}/complete"
        ).status_code
        == 404
    )
    assert (
        client.get(
            f"/api/learners/{stranger}/interventions/{assignment_id}/follow-up"
        ).status_code
        == 404
    )


def test_progress_is_empty_but_complete_before_assessment(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)

    progress = client.get(f"/api/learners/{learner_id}/progress")

    assert progress.status_code == 200
    payload = progress.json()
    assert len(payload["mastery"]) == 5
    assert all(item["assessed"] is False for item in payload["mastery"])
    assert payload["events"] == []
    assert payload["interventions"] == []


def test_assessment_never_lists_follow_up_questions(client: TestClient) -> None:
    questions = _assessment_questions(client)

    assert len(questions) == 10
    assert all("followup" not in question["id"] for question in questions)
    assert all("correct_option_id" not in question for question in questions)


def test_unknown_learner_and_assignment_are_404(client: TestClient) -> None:
    assert (
        client.post("/api/learners/missing/recommendation").status_code == 404
    )

    learner_id = _create_learner(client)
    assert (
        client.get(
            f"/api/learners/{learner_id}/interventions/missing"
        ).status_code
        == 404
    )
    assert (
        client.get(
            f"/api/learners/{learner_id}/interventions/missing/follow-up"
        ).status_code
        == 404
    )
