"""Tests for seeded concepts, lessons, and the assessment read API."""

from __future__ import annotations

import json

from fastapi.testclient import TestClient


def test_concepts_are_ordered_and_have_prerequisites(client: TestClient) -> None:
    response = client.get("/api/concepts")

    assert response.status_code == 200
    concepts = response.json()
    assert [concept["id"] for concept in concepts] == [
        "current",
        "voltage",
        "resistance",
        "ohms_law",
        "simple_circuits",
    ]
    by_id = {concept["id"]: concept for concept in concepts}
    assert by_id["current"]["prerequisites"] == []
    assert by_id["voltage"]["prerequisites"] == ["current"]
    assert by_id["resistance"]["prerequisites"] == ["current"]
    assert set(by_id["ohms_law"]["prerequisites"]) == {"voltage", "resistance"}
    assert set(by_id["simple_circuits"]["prerequisites"]) == {
        "ohms_law",
        "current",
    }


def test_lesson_list_covers_all_concepts(client: TestClient) -> None:
    response = client.get("/api/lessons")

    assert response.status_code == 200
    lessons = response.json()
    assert len(lessons) == 5
    assert lessons[0]["concept_id"] == "current"


def test_lesson_has_three_formats_and_a_real_diagram(client: TestClient) -> None:
    response = client.get("/api/lessons/current")

    assert response.status_code == 200
    payload = response.json()
    assert payload["concept"]["title"] == "Electric current"
    content = payload["lesson"]["content"]
    assert {"structured", "simplified", "steps", "key_points"} <= content.keys()
    assert len(content["steps"]) >= 2
    description = content["diagram"]["description"]
    assert "battery" in description.lower()
    assert "current" in description.lower()
    # A useful description explains the circuit, not just names the image.
    assert len(description) > 300


def test_lesson_404_for_unknown_concept(client: TestClient) -> None:
    response = client.get("/api/lessons/photons")

    assert response.status_code == 404


def test_assessment_has_ten_questions_and_no_answer_key(
    client: TestClient,
) -> None:
    response = client.get("/api/assessments/electricity")

    assert response.status_code == 200
    payload = response.json()
    assert len(payload["questions"]) == 10
    assert len(payload["concepts"]) == 5
    assert "correct_option_id" not in json.dumps(payload)
    assert "explanation" not in json.dumps(payload)
    for question in payload["questions"]:
        assert len(question["options"]) == 4
        assert question["concept_id"] in {c["id"] for c in payload["concepts"]}
