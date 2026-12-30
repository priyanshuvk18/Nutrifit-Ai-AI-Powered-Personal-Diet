import pytest
import pandas as pd

from backend.ml.simple_food_classifier import SimpleFoodClassifier


@pytest.fixture
def classifier(tmp_path):
    """Create an isolated nutrition database for testing."""
    csv_path = tmp_path / "nutrition.csv"

    df = pd.DataFrame([
        {
            "food_name": "Chicken Breast",
            "serving_size": "100g",
            "calories": 165,
            "protein_g": 31,
            "carbs_g": 0,
            "fat_g": 3.6,
            "category": "Protein"
        },
        {
            "food_name": "Apple",
            "serving_size": "1 medium",
            "calories": 95,
            "protein_g": 0.5,
            "carbs_g": 25,
            "fat_g": 0.3,
            "category": "Fruit"
        }
    ])

    df.to_csv(csv_path, index=False)
    return SimpleFoodClassifier(str(csv_path))


def test_exact_food_match_returns_database_nutrition(classifier):
    result = classifier.get_nutrition_info("Chicken Breast")

    assert result["detected"] is True
    assert result["food_name"] == "Chicken Breast"
    assert result["calories"] == 165
    assert result["protein_g"] == 31
    assert result["serving_size"] == "100g"


def test_food_match_is_case_insensitive(classifier):
    result = classifier.get_nutrition_info("CHICKEN BREAST")

    assert result["detected"] is True
    assert result["calories"] == 165


def test_unknown_food_does_not_return_fabricated_nutrition(classifier):
    result = classifier.get_nutrition_info("Unknown Food XYZ")

    assert result["detected"] is False
    assert result["category"] == "Unknown"
    assert "calories" not in result
    assert "protein_g" not in result
    assert "carbs_g" not in result
    assert "fat_g" not in result


def test_image_recognition_is_explicitly_unavailable(classifier):
    with pytest.raises(RuntimeError, match="currently unavailable"):
        classifier.analyze_image("nonexistent-image.jpg")
