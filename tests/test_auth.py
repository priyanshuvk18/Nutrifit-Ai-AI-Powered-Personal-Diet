"""
Test authentication endpoints and JWT functionality
"""
import pytest
from fastapi.testclient import TestClient
from backend.main import app

@pytest.fixture
def client():
    """Create a test client with startup/shutdown events triggered"""
    with TestClient(app) as c:
        yield c



class TestAuthentication:
    """Test user authentication flows"""
    
    def test_register_user(self, client):
        """Test user registration"""
        response = client.post("/api/auth/register", json={
            "email": "test@example.com",
            "password": "testpassword123",
            "full_name": "Test User",
            "age": 25,
            "gender": "male",
            "height": 175,
            "weight": 70
        })

        assert response.status_code in [200, 201, 409]  # 409 if user exists
        if response.status_code in [200, 201]:
            data = response.json()
            assert "access_token" in data or "id" in data
    
    def test_login_user(self, client):
        """Test user login with valid credentials"""
        # First register
        client.post("/api/auth/register", json={
            "email": "login_test@example.com",
            "password": "testpass123",
            "full_name": "Login Test"
        })
        
        # Then login
        response = client.post("/api/auth/login", json={
            "email": "login_test@example.com",
            "password": "testpass123"
        })

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
    
    def test_login_invalid_credentials(self, client):
        """Test login with invalid credentials"""
        response = client.post("/api/auth/login", json={
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401

    
    def test_get_current_user(self, client):
        """Test getting current user profile"""
        # Register and login
        client.post("/api/auth/register", json={
            "email": "profile_test@example.com",
            "password": "testpass123",
            "full_name": "Profile Test"
        })
        
        login_response = client.post("/api/auth/login", json={
            "email": "profile_test@example.com",
            "password": "testpass123"
        })
        token = login_response.json()["access_token"]
        
        # Get profile
        response = client.get("/api/auth/me", headers={
            "Authorization": f"Bearer {token}"
        })
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "profile_test@example.com"



class TestPasswordSecurity:
    """Test password hashing and security"""
    
    def test_password_hashing(self):
        """Test that passwords are hashed"""
        from backend.auth import get_password_hash, verify_password
        
        password = "mysecretpassword"
        hashed = get_password_hash(password)
        
        # Hash should be different from plain password
        assert hashed != password
        
        # Verify should work
        assert verify_password(password, hashed) is True
        assert verify_password("wrongpassword", hashed) is False
