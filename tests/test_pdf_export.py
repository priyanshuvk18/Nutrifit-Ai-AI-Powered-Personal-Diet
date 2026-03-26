"""
Test PDF export functionality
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
        "email": "pdf_test@example.com",
        "password": "testpass123",
        "full_name": "PDF Test"
    })
    response = client.post("/api/auth/login", json={
        "email": "pdf_test@example.com",
        "password": "testpass123"
    })
    return response.json()["access_token"]



class TestPDFGeneration:
    """Test PDF export endpoints"""
    
    def test_export_health_summary(self, client):
        """Test exporting health summary to PDF"""
        token = get_auth_token(client)
        response = client.post("/api/pdf/export-health-summary", headers={
            "Authorization": f"Bearer {token}"
        })
        # Should return PDF or 404 if no data
        assert response.status_code in [200, 404]
        if response.status_code == 200:
            assert response.headers["content-type"] == "application/pdf"
    
    def test_pdf_content_type(self, client):
        """Test that PDF exports have correct content type"""
        token = get_auth_token(client)
        response = client.post("/api/pdf/export-health-summary", headers={
            "Authorization": f"Bearer {token}"
        })
        if response.status_code == 200:
            assert "application/pdf" in response.headers.get("content-type", "")
            assert "attachment" in response.headers.get("content-disposition", "")

