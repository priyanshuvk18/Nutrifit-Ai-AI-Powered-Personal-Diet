# NutriFit AI - Testing Guide

## Setup

Install test dependencies:
```bash
pip install pytest pytest-asyncio pytest-cov httpx
```

## Running Tests

### Run all tests:
```bash
pytest
```

### Run specific test file:
```bash
pytest tests/test_auth.py
```

### Run with coverage:
```bash
pytest --cov=backend --cov-report=html
```

### Run only unit tests:
```bash
pytest -m unit
```

### Run only integration tests:
```bash
pytest -m integration
```

## Test Structure

```
tests/
├── __init__.py
├── conftest.py          # Shared fixtures
├── test_auth.py         # Authentication tests
├── test_calculators.py  # Health calculator tests
├── test_gamification.py # Gamification system tests
├── test_pdf_export.py   # PDF export tests
└── README.md           # This file
```

## Test Categories

### Unit Tests
- Authentication (login, register, JWT)
- Password hashing
- Calculator logic (BMI, BMR, TDEE, Macros, Water)
- Input validation

### Integration Tests  
- API endpoints
- Database operations
- File uploads
- PDF generation

### Future Tests
- OCR accuracy tests
- Food recognition model tests
- RAG chatbot response quality
- End-to-end user flows

## Writing New Tests

1. Create test file: `test_<feature>.py`
2. Import TestClient: `from fastapi.testclient import TestClient`
3. Group related tests in classes
4. Use descriptive test names: `test_<what>_<scenario>`

Example:
```python
class TestFeature:
    def test_feature_success_case(self):
        # Test implementation
        pass
    
    def test_feature_error_case(self):
        # Test error handling
        pass
```

## CI/CD Integration

Add to GitHub Actions:
```yaml
- name: Run tests
  run: pytest --cov=backend --cov-report=xml
```

## Coverage Goals

- Target: 80% code coverage
- Critical paths: 95% coverage
- New features: Must include tests
