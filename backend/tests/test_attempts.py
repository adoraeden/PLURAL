"""Tests for attempt recording, server-side marking, and BKT mastery updates."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.services.bkt import BKTParameters, update


def _create_learner(client: TestClient) -> str:
    return client.post("/api/learners", json={"display_name": "Test"}).json()["id"]


def _assessment(client: TestClient) -> dict:
    return client.get("/api/assessments/electricity").json()


def _correct_option(question_id: str) -> str:
    from app.content import load_content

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
        option["id"]
        for option in question["options"]
        if option["id"] != correct
    )


def _submit_weak_assessment(client: TestClient, learner_id: str) -> None:
    """Submit the full assessment, deliberately missing every voltage answer."""
    answers = []
    for question in _assessment(client)["questions"]:
        if question["concept_id"] == "voltage":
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


def _open_voltage_assignment(client: TestClient, learner_id: str) -> str:
    """Create (but do not complete) the voltage intervention assignment."""
    _submit_weak_assessment(client, learner_id)
    recommendation = client.post(
        f"/api/learners/{learner_id}/recommendation"
    ).json()
    assert recommendation["concept"]["id"] == "voltage"
    assert recommendation["assignment"]["completed_at"] is None
    return recommendation["assignment"]["id"]


def _complete_voltage_intervention(client: TestClient, learner_id: str) -> str:
    assignment_id = _open_voltage_assignment(client, learner_id)
    completed = client.patch(
        f"/api/learners/{learner_id}/interventions/{assignment_id}/complete"
    )
    assert completed.status_code == 200
    assert completed.json()["completed_at"] is not None
    return assignment_id


def test_single_correct_attempt_updates_mastery(client: TestClient) -> None:
    learner_id = _create_learner(client)
    question = next(
        q for q in _assessment(client)["questions"] if q["id"] == "q-voltage-1"
    )
    correct = _correct_option("q-voltage-1")

    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-voltage-1",
            "selected_option_id": correct,
        },
    )

    assert response.status_code == 201
    payload = response.json()
    expected = round(update(0.25, True, BKTParameters()), 6)
    assert payload["is_correct"] is True
    assert payload["correct_option_id"] == correct
    assert payload["explanation"]
    assert payload["previous_mastery"] == 0.25
    assert payload["p_mastery"] == expected

    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    voltage = next(item for item in mastery if item["concept_id"] == "voltage")
    assert voltage["p_mastery"] == expected
    assert voltage["attempts_count"] == 1
    assert voltage["assessed"] is True


def test_single_incorrect_attempt_lowers_mastery(client: TestClient) -> None:
    learner_id = _create_learner(client)
    question = next(
        q for q in _assessment(client)["questions"] if q["id"] == "q-current-1"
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
    payload = response.json()
    assert payload["is_correct"] is False
    assert payload["p_mastery"] < payload["previous_mastery"]
    assert payload["p_mastery"] == round(update(0.25, False, BKTParameters()), 6)


def test_unknown_option_is_rejected_without_writing(client: TestClient) -> None:
    learner_id = _create_learner(client)

    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-current-1",
            "selected_option_id": "zz",
        },
    )

    assert response.status_code == 422
    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    assert all(item["assessed"] is False for item in mastery)


def test_unknown_question_and_learner_are_404(client: TestClient) -> None:
    learner_id = _create_learner(client)

    assert (
        client.post(
            "/api/attempts",
            json={
                "learner_id": learner_id,
                "question_id": "q-missing",
                "selected_option_id": "a",
            },
        ).status_code
        == 404
    )
    assert (
        client.post(
            "/api/attempts",
            json={
                "learner_id": "missing",
                "question_id": "q-current-1",
                "selected_option_id": "a",
            },
        ).status_code
        == 404
    )


def test_unassessed_mastery_returns_priors(client: TestClient) -> None:
    learner_id = _create_learner(client)

    response = client.get(f"/api/learners/{learner_id}/mastery")

    assert response.status_code == 200
    mastery = response.json()
    assert len(mastery) == 5
    for item in mastery:
        assert item["p_mastery"] == 0.25
        assert item["attempts_count"] == 0
        assert item["assessed"] is False


def test_batch_submission_marks_every_answer_and_updates_each_concept(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    questions = _assessment(client)["questions"]

    # Answer current correctly and voltage incorrectly, so the two concepts
    # move in opposite directions.
    answers = []
    for question in questions:
        correct = _correct_option(question["id"])
        if question["concept_id"] == "voltage":
            selected = _wrong_option(question)
        else:
            selected = correct
        answers.append(
            {"question_id": question["id"], "selected_option_id": selected}
        )

    response = client.post(
        "/api/assessments/electricity/submit",
        json={"learner_id": learner_id, "answers": answers},
    )

    assert response.status_code == 200
    payload = response.json()
    assert len(payload["results"]) == 10
    assert all(item["explanation"] for item in payload["results"])
    assert all(
        item["is_correct"]
        for item in payload["results"]
        if item["concept_id"] != "voltage"
    )
    assert all(
        not item["is_correct"]
        for item in payload["results"]
        if item["concept_id"] == "voltage"
    )

    mastery = {item["concept_id"]: item for item in payload["mastery"]}
    assert mastery["current"]["p_mastery"] > 0.25
    assert mastery["voltage"]["p_mastery"] < 0.25
    assert mastery["current"]["attempts_count"] == 2
    assert mastery["voltage"]["attempts_count"] == 2
    assert all(item["assessed"] for item in mastery.values())


def test_batch_rejects_duplicate_questions(client: TestClient) -> None:
    learner_id = _create_learner(client)

    response = client.post(
        "/api/assessments/electricity/submit",
        json={
            "learner_id": learner_id,
            "answers": [
                {"question_id": "q-current-1", "selected_option_id": "a"},
                {"question_id": "q-current-1", "selected_option_id": "a"},
            ],
        },
    )

    assert response.status_code == 422


def test_batch_invalid_option_writes_no_partial_attempts(client: TestClient) -> None:
    learner_id = _create_learner(client)
    questions = _assessment(client)["questions"][:2]

    response = client.post(
        "/api/assessments/electricity/submit",
        json={
            "learner_id": learner_id,
            "answers": [
                {
                    "question_id": questions[0]["id"],
                    "selected_option_id": questions[0]["options"][0]["id"],
                },
                {
                    "question_id": questions[1]["id"],
                    "selected_option_id": "not-an-option",
                },
            ],
        },
    )

    assert response.status_code == 422
    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    assert all(item["assessed"] is False for item in mastery)
    progress = client.get(f"/api/learners/{learner_id}/progress").json()
    assert progress["events"] == []


def test_batch_rejects_unknown_question(client: TestClient) -> None:
    learner_id = _create_learner(client)

    response = client.post(
        "/api/assessments/electricity/submit",
        json={
            "learner_id": learner_id,
            "answers": [
                {"question_id": "q-current-1", "selected_option_id": "a"},
                {"question_id": "q-missing", "selected_option_id": "a"},
            ],
        },
    )

    assert response.status_code == 404


def test_mastery_survives_separate_requests(client: TestClient) -> None:
    learner_id = _create_learner(client)
    question = next(
        q for q in _assessment(client)["questions"] if q["id"] == "q-ohms-law-1"
    )

    client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": question["id"],
            "selected_option_id": _correct_option(question["id"]),
        },
    )

    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    ohms_law = next(item for item in mastery if item["concept_id"] == "ohms_law")
    assert ohms_law["attempts_count"] == 1
    assert ohms_law["p_mastery"] > 0.25

def test_attempt_endpoints_reject_invalid_response_mode_without_writing(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)

    single = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-current-1",
            "selected_option_id": "a",
            "response_mode": "gesture",
        },
    )
    assert single.status_code == 422

    batch = client.post(
        "/api/assessments/electricity/submit",
        json={
            "learner_id": learner_id,
            "response_mode": "gesture",
            "answers": [
                {"question_id": "q-current-1", "selected_option_id": "a"}
            ],
        },
    )
    assert batch.status_code == 422

    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    assert all(item["assessed"] is False for item in mastery)
    progress = client.get(f"/api/learners/{learner_id}/progress").json()
    assert progress["events"] == []


def test_follow_up_attempt_rejected_before_intervention_completion(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    # An open (not yet completed) voltage assignment exists.
    _open_voltage_assignment(client, learner_id)

    mastery_before = client.get(f"/api/learners/{learner_id}/mastery").json()
    progress_before = client.get(f"/api/learners/{learner_id}/progress").json()

    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-voltage-followup",
            "selected_option_id": _correct_option("q-voltage-followup"),
        },
    )

    assert response.status_code == 409
    assert client.get(f"/api/learners/{learner_id}/mastery").json() == mastery_before
    progress_after = client.get(f"/api/learners/{learner_id}/progress").json()
    assert progress_after["events"] == progress_before["events"]
    assert progress_after["mastery"] == progress_before["mastery"]


def test_follow_up_attempt_succeeds_after_intervention_completion(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    _complete_voltage_intervention(client, learner_id)

    before = {
        item["concept_id"]: item["p_mastery"]
        for item in client.get(f"/api/learners/{learner_id}/mastery").json()
    }

    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-voltage-followup",
            "selected_option_id": _correct_option("q-voltage-followup"),
        },
    )

    assert response.status_code == 201
    assert response.json()["is_correct"] is True

    mastery = {
        item["concept_id"]: item
        for item in client.get(f"/api/learners/{learner_id}/mastery").json()
    }
    assert mastery["voltage"]["p_mastery"] > before["voltage"]
    assert mastery["voltage"]["attempts_count"] == 3


def test_other_learners_completed_assignment_does_not_unlock_follow_up(
    client: TestClient,
) -> None:
    owner_id = _create_learner(client)
    _complete_voltage_intervention(client, owner_id)

    stranger_id = _create_learner(client)
    response = client.post(
        "/api/attempts",
        json={
            "learner_id": stranger_id,
            "question_id": "q-voltage-followup",
            "selected_option_id": _correct_option("q-voltage-followup"),
        },
    )

    assert response.status_code == 409
    mastery = client.get(f"/api/learners/{stranger_id}/mastery").json()
    assert all(item["assessed"] is False for item in mastery)


def test_completed_assignment_for_another_concept_does_not_unlock_follow_up(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)
    # Completing the voltage intervention must not unlock the current follow-up.
    _complete_voltage_intervention(client, learner_id)

    response = client.post(
        "/api/attempts",
        json={
            "learner_id": learner_id,
            "question_id": "q-current-followup",
            "selected_option_id": _correct_option("q-current-followup"),
        },
    )

    assert response.status_code == 409
    mastery = {
        item["concept_id"]: item
        for item in client.get(f"/api/learners/{learner_id}/mastery").json()
    }
    assert mastery["current"]["attempts_count"] == 2
    assert mastery["voltage"]["attempts_count"] == 2


def test_batch_with_premature_follow_up_is_rejected_without_writing(
    client: TestClient,
) -> None:
    learner_id = _create_learner(client)

    response = client.post(
        "/api/assessments/electricity/submit",
        json={
            "learner_id": learner_id,
            "answers": [
                {
                    "question_id": "q-current-1",
                    "selected_option_id": _correct_option("q-current-1"),
                },
                {
                    "question_id": "q-voltage-followup",
                    "selected_option_id": _correct_option("q-voltage-followup"),
                },
            ],
        },
    )

    assert response.status_code == 409
    mastery = client.get(f"/api/learners/{learner_id}/mastery").json()
    assert all(item["assessed"] is False for item in mastery)
    progress = client.get(f"/api/learners/{learner_id}/progress").json()
    assert progress["events"] == []

