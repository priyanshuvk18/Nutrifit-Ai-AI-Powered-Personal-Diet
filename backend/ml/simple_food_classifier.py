"""
Simple food classifier using pre-trained model
For demo purposes without needing to train on large datasets
"""

import numpy as np
from PIL import Image
import pandas as pd
from typing import Dict, List
import os
import json


class SimpleFoodClassifier:
    """Simple rule-based food classifier for demo purposes"""
    
    def __init__(self, nutrition_db_path: str):
        try:
            print(f"Loading nutrition database from: {nutrition_db_path}")
            self.nutrition_db = pd.read_csv(nutrition_db_path)
            print(f"Successfully loaded {len(self.nutrition_db)} food items.")
        except Exception as e:
            print(f"CRITICAL: Failed to load nutrition database: {str(e)}")
            # Create an empty dataframe with required columns to prevent crash
            self.nutrition_db = pd.DataFrame(columns=['food_name', 'serving_size', 'calories', 'protein_g', 'carbs_g', 'fat_g', 'category'])
            
        self.food_keywords = self._build_keyword_map()
    
    def _build_keyword_map(self) -> Dict:
        """Build keyword-based classification map"""
        keywords = {}
        for _, row in self.nutrition_db.iterrows():
            food_name = row['food_name'].lower()
            # Convert to standard Python types to avoid JSON serialization issues with numpy types
            row_dict = row.to_dict()
            processed_info = {}
            for k, v in row_dict.items():
                if hasattr(v, 'item'): # Handle numpy types
                    processed_info[k] = v.item()
                else:
                    processed_info[k] = v
            keywords[food_name] = processed_info
        return keywords
    
    def analyze_image(self, image_path: str) -> Dict:
        """Image recognition is disabled until a genuine model is integrated."""
        raise RuntimeError(
            "Food image recognition is currently unavailable. "
            "A validated food recognition model has not been configured."
        )

    def estimate_from_text(self, food_name: str) -> Dict:
        """Return nutrition only when an exact database match exists."""
        normalized_name = " ".join(food_name.casefold().split())

        if not normalized_name:
            return {
                "food_name": food_name,
                "detected": False
            }

        for name, info in self.food_keywords.items():
            if " ".join(name.casefold().split()) == normalized_name:
                return {
                    **info,
                    "detected": True
                }

        return {
            "food_name": food_name,
            "detected": False,
            "category": "Unknown"
        }

    def get_nutrition_info(self, food_name: str) -> Dict:
        """Get detailed nutrition info"""
        return self.estimate_from_text(food_name)
    
    def batch_analyze(self, image_paths: List[str]) -> List[Dict]:
        """Analyze multiple food images"""
        results = []
        for image_path in image_paths:
            try:
                result = self.analyze_image(image_path)
                results.append(result)
            except Exception as e:
                results.append({
                    'error': str(e),
                    'image_path': image_path
                })
        return results


# Pre-defined food detection helpers
def detect_food_color(image_path: str) -> str:
    """Detect dominant color in food image"""
    img = Image.open(image_path).resize((150, 150))
    img_array = np.array(img)
    
    # Calculate average color
    avg_color = img_array.mean(axis=(0, 1))
    
    # Classify by color
    r, g, b = avg_color
    
    if g > r and g > b:
        return 'green'  # Vegetables
    elif r > g and r > b:
        return 'red'  # Fruits, meat
    elif (r + g) > b * 1.5:
        return 'yellow'  # Grains, bread
    else:
        return 'mixed'


# Initialize global classifier
_global_classifier = None


def get_food_classifier(nutrition_db_path: str = None):
    """Get singleton food classifier instance"""
    global _global_classifier
    
    if _global_classifier is None:
        try:
            if nutrition_db_path is None:
                # Fallback to direct relative if no path provided
                nutrition_db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'nutrition_dataset.csv')
            
            _global_classifier = SimpleFoodClassifier(nutrition_db_path)
        except Exception as e:
            print(f"Error initializing food classifier: {e}")
            # Ensure we at least have an empty classifier instead of crashing
            _global_classifier = SimpleFoodClassifier("") 
            
    return _global_classifier
