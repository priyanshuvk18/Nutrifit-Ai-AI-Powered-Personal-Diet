import uuid

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.routers import food as food_router


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def authenticated_client(client):
    email = f"food-test-{uuid.uuid4().hex}@example.com"

    register_response = client.post(
        "/api/auth/register",
        json={
            "email": email,
            "password": "testpassword123",
            "full_name": "Food API Test",
            "age": 25,
            "gender": "male",
            "height": 175,
            "weight": 70,
        },
    )
    assert register_response.status_code == 201

    login_response = client.post(
        "/api/auth/login",
        json={"email": email, "password": "testpassword123"},
    )
    assert login_response.status_code == 200

    token = login_response.json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token}"})

    yield client

    client.headers.pop("Authorization", None)


def test_food_search_requires_authentication(client):
    response = client.post(
        "/api/search-food",
        params={"food_name": "Apple"},
    )

    assert response.status_code == 401


def test_food_upload_requires_authentication(client):
    response = client.post(
        "/api/upload-food",
        files={"file": ("apple.jpg", b"fake-image-content", "image/jpeg")},
    )

    assert response.status_code == 401


def test_unknown_food_returns_no_fabricated_nutrition(
    authenticated_client, monkeypatch
):
    class FakeClassifier:
        def get_nutrition_info(self, food_name):
            return {
                "food_name": food_name,
                "detected": False,
                "category": "Unknown",
            }

    monkeypatch.setattr(
        food_router,
        "get_food_classifier",
        lambda path: FakeClassifier(),
    )

    response = authenticated_client.post(
        "/api/search-food",
        params={"food_name": "Unknown Food XYZ"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["found"] is False
    assert data["nutrition"] is None
    assert data["category"] == "Unknown"
    assert data["message"] is not None


def test_known_food_returns_database_nutrition(
    authenticated_client, monkeypatch
):
    class FakeClassifier:
        def get_nutrition_info(self, food_name):
            return {
                "food_name": "Apple",
                "detected": True,
                "category": "Fruit",
                "calories": 95,
                "protein_g": 0.5,
                "carbs_g": 25,
                "fat_g": 0.3,
                "serving_size": "1 medium",
            }

    monkeypatch.setattr(
        food_router,
        "get_food_classifier",
        lambda path: FakeClassifier(),
    )

    response = authenticated_client.post(
        "/api/search-food",
        params={"food_name": "Apple"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["found"] is True
    assert data["food_name"] == "Apple"
    assert data["nutrition"]["calories"] == 95
    assert data["nutrition"]["protein_g"] == 0.5
    assert data["nutrition"]["carbs_g"] == 25
    assert data["nutrition"]["fat_g"] == 0.3
    assert data["nutrition"]["serving_size"] == "1 medium"


def test_food_upload_returns_503_without_saving(
    authenticated_client, monkeypatch
):
    def unexpected_database_access():
        raise AssertionError("Food upload must not access the food log database")

    monkeypatch.setattr(
        food_router,
        "get_food_logs_collection",
        unexpected_database_access,
    )

    response = authenticated_client.post(
        "/api/upload-food",
        files={"file": ("apple.jpg", b"fake-image-content", "image/jpeg")},
    )

    assert response.status_code == 503
    assert "No food entry was saved" in response.json()["detail"]
