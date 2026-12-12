"""Tests for learner creation and voluntary support preferences."""

from __future__ import annotations

from fastapi.testclient import TestClient


def test_create_learner_has_safe_defaults(client: TestClient) -> None:
    response = client.post("/api/learners", json={"display_name": "  Sam  "})

    assert response.status_code == 201
    payload = response.json()
    assert payload["display_name"] == "Sam"
    assert len(payload["id"]) == 32
    profile = payload["profile"]
    assert profile == {
        "text_scale": 100,
        "high_contrast": False,
        "reduced_motion": False,
        "read_aloud": False,
        "preferred_explanation": "structured",
        "response_mode": "select",
    }


def test_learner_can_be_created_without_a_name(client: TestClient) -> None:
    response = client.post("/api/learners", json={})

    assert response.status_code == 201
    assert response.json()["display_name"] is None


def test_profile_update_persists(client: TestClient) -> None:
    learner_id = client.post("/api/learners", json={}).json()["id"]

    update = client.patch(
        f"/api/learners/{learner_id}/profile",
        json={
            "text_scale": 130,
            "read_aloud": True,
            "preferred_explanation": "steps",
            "response_mode": "voice",
        },
    )

    assert update.status_code == 200
    profile = update.json()["profile"]
    assert profile["text_scale"] == 130
    assert profile["read_aloud"] is True
    assert profile["preferred_explanation"] == "steps"
    assert profile["response_mode"] == "voice"

    reloaded = client.get(f"/api/learners/{learner_id}").json()
    assert reloaded["profile"]["text_scale"] == 130
    assert reloaded["profile"]["response_mode"] == "voice"


def test_profile_update_persists_display_name(client: TestClient) -> None:
    learner_id = client.post(
        "/api/learners", json={"display_name": "First name"}
    ).json()["id"]

    update = client.patch(
        f"/api/learners/{learner_id}/profile",
        json={"display_name": "Updated learner"},
    )

    assert update.status_code == 200
    assert update.json()["display_name"] == "Updated learner"
    assert client.get(f"/api/learners/{learner_id}").json()["display_name"] == "Updated learner"


def test_profile_update_trims_display_name_and_allows_blank_name(client: TestClient) -> None:
    learner_id = client.post(
        "/api/learners", json={"display_name": "Initial"}
    ).json()["id"]

    updated = client.patch(
        f"/api/learners/{learner_id}/profile",
        json={"display_name": "  Updated learner  "},
    )
    assert updated.status_code == 200
    assert updated.json()["display_name"] == "Updated learner"

    cleared = client.patch(
        f"/api/learners/{learner_id}/profile",
        json={"display_name": "   "},
    )
    assert cleared.status_code == 200
    assert cleared.json()["display_name"] is None


def test_display_name_over_limit_is_rejected(client: TestClient) -> None:
    too_long = "x" * 81
    created = client.post("/api/learners", json={"display_name": too_long})
    assert created.status_code == 422

    learner_id = client.post("/api/learners", json={}).json()["id"]
    updated = client.patch(
        f"/api/learners/{learner_id}/profile",
        json={"display_name": too_long},
    )
    assert updated.status_code == 422


def test_unknown_preference_value_is_rejected(client: TestClient) -> None:
    learner_id = client.post("/api/learners", json={}).json()["id"]

    response = client.patch(
        f"/api/learners/{learner_id}/profile", json={"text_scale": 111}
    )

    assert response.status_code == 422


def test_unknown_learner_returns_404(client: TestClient) -> None:
    assert client.get("/api/learners/not-a-learner").status_code == 404
    assert (
        client.patch(
            "/api/learners/not-a-learner/profile", json={"read_aloud": True}
        ).status_code
        == 404
    )
