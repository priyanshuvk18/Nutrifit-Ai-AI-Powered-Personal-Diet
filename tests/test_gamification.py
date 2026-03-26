"""
Test gamification system endpoints
"""
import pytest
from fastapi.testclient import TestClient
from backend.main import app

@pytest.fixture
def client():
    """Create a test client with startup/shutdown events triggered"""
    with TestClient(app) as c:
        yield c


def get_auth_token(client):
    """Helper to get authentication token"""
    client.post("/api/auth/register", json={
        "email": "gamer@example.com",
        "password": "testpass123",
        "full_name": "Gamer Test"
    })
    response = client.post("/api/auth/login", json={
        "email": "gamer@example.com",
        "password": "testpass123"
    })
    return response.json()["access_token"]



class TestGamificationPoints:
    """Test points system"""
    
    def test_get_user_points(self, client):
        """Test getting user points and level"""
        token = get_auth_token(client)
        response = client.get("/api/gamification/points", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert "total_points" in data
        assert "level" in data
        assert "current_streak" in data
    
    def test_award_points(self, client):
        """Test awarding points to user"""
        token = get_auth_token(client)
        response = client.post("/api/gamification/award-points?action=meal_log&points=10", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert data["points_awarded"] >= 10



class TestGamificationBadges:
    """Test badge system"""
    
    def test_get_badges(self, client):
        """Test getting user badges"""
        token = get_auth_token(client)
        response = client.get("/api/gamification/badges", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert "badges" in data
        assert "total_points" in data



class TestGamificationAchievements:
    """Test achievements system"""
    
    def test_get_achievements(self, client):
        """Test getting achievements"""
        token = get_auth_token(client)
        response = client.get("/api/gamification/achievements", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert "achievements" in data
        assert isinstance(data["achievements"], list)
    
    def test_unlock_achievement(self, client):
        """Test unlocking an achievement"""
        token = get_auth_token(client)
        response = client.post("/api/gamification/unlock-achievement?achievement_key=first_meal", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code in [200, 400]  # 400 if already unlocked



class TestGamificationLeaderboard:
    """Test leaderboard"""
    
    def test_get_leaderboard(self, client):
        """Test getting leaderboard"""
        response = client.get("/api/gamification/leaderboard")
        assert response.status_code == 200
        data = response.json()
        assert "leaderboard" in data
        assert isinstance(data["leaderboard"], list)

