"""
Test health calculators endpoints
"""
import pytest
from fastapi.testclient import TestClient
from backend.main import app

@pytest.fixture
def client():
    """Create a test client with startup/shutdown events triggered"""
    with TestClient(app) as c:
        yield c



class TestHealthCalculators:
    """Test health calculator endpoints"""
    
    def test_bmi_calculator(self, client):
        """Test BMI calculation"""
        response = client.post("/api/calculators/bmi", json={
            "weight": 70,
            "height": 175
        })
        assert response.status_code == 200
        data = response.json()
        assert "bmi" in data
        assert "category" in data
        assert 22 < data["bmi"] < 23  # 70kg at 175cm ≈ 22.86
    
    def test_bmr_calculator(self, client):
        """Test BMR calculation"""
        response = client.post("/api/calculators/bmr", json={
            "weight": 70,
            "height": 175,
            "age": 25,
            "gender": "male"
        })
        assert response.status_code == 200
        data = response.json()
        assert "bmr" in data
        assert data["bmr"] > 0
    
    def test_tdee_calculator(self, client):
        """Test TDEE calculation"""
        response = client.post("/api/calculators/tdee", json={
            "bmr": 1600,
            "activity_level": "moderate"
        })
        assert response.status_code == 200
        data = response.json()
        assert "tdee" in data
        assert data["tdee"] == 1600 * 1.55

    
    def test_macro_calculator(self, client):
        """Test macro calculator"""
        response = client.post("/api/calculators/macros", json={
            "tdee": 2500,
            "goal": "maintenance"
        })
        assert response.status_code == 200
        data = response.json()
        assert "protein" in data
        assert "carbs" in data
        assert "fat" in data
        assert "daily_calories" in data

    
    def test_water_intake_calculator(self, client):
        """Test water intake calculator"""
        response = client.post("/api/calculators/water-intake?weight=70&activity_level=moderate")
        assert response.status_code == 200
        data = response.json()
        assert "daily_water_ml" in data
        assert "glasses_8oz" in data
        assert data["daily_water_ml"] > 0



class TestCalculatorValidation:
    """Test calculator input validation"""
    
    def test_bmi_invalid_input(self, client):
        """Test BMI with invalid inputs"""
        response = client.post("/api/calculators/bmi", json={
            "weight": -70,
            "height": 175
        })
        assert response.status_code == 422  # Validation error
    
    def test_bmr_missing_fields(self, client):
        """Test BMR with missing fields"""
        response = client.post("/api/calculators/bmr", json={
            "weight": 70
        })
        assert response.status_code == 422
