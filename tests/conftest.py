import os
os.environ["DATABASE_NAME"] = "nutrifit_test_db"
import pytest
import asyncio


@pytest.fixture(scope="session")
def event_loop():
    """Create an event loop for the test session"""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session", autouse=True)
async def init_db():
    """Initialize the global database connection for tests using a test database"""
    from backend.database import connect_to_sqlite, close_sqlite_connection

    await connect_to_sqlite(":memory:")
    
    yield
    
    await close_sqlite_connection()


@pytest.fixture(scope="session")
async def test_db():
    """Get the test database instance"""
    from backend.database import db
    return db.db


@pytest.fixture
def test_user_data():
    """Sample user data for testing"""
    return {
        "email": "testuser@example.com",
        "password": "testpassword123",
        "full_name": "Test User",
        "age": 25,
        "gender": "male",
        "height": 175,
        "weight": 70,
        "activity_level": "moderate",
        "goal": "maintenance"
    }


@pytest.fixture
def test_health_metrics():
    """Sample health metrics for testing"""
    return {
        "fasting_glucose": 95,
        "total_cholesterol": 180,
        "hdl_cholesterol": 50,
        "ldl_cholesterol": 110,
        "systolic_bp": 120,
        "diastolic_bp": 80,
        "bmi": 22.86
    }
