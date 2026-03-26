from google import genai
try:
    from google.genai import types
except ImportError:
    types = None
from typing import Dict, List, Optional
import json
from ..config import settings
from ..schemas import HealthMetrics, UserInDB

# Lazy-load Gemini client
_client = None

def get_gemini_client():
    """Get or initialize Gemini client lazily"""
    global _client
    if _client is None:
        api_key = settings.GEMINI_API_KEY
        if not api_key:
            raise ValueError("Gemini API key not found. Please set GEMINI_API_KEY in your .env file.")
        print(f"Initializing Gemini client (google-genai) for plan generation...")
        _client = genai.Client(api_key=api_key)
    return _client

class DietPlanGenerator:
    """Generate personalized diet plans using Google Gemini"""
    
    @staticmethod
    def create_diet_plan_prompt(user: UserInDB, metrics: HealthMetrics, risk_level: str) -> str:
        """Create prompt for diet plan generation"""
        
        # Calculate BMI if not present
        bmi = metrics.bmi
        if not bmi and user.weight and user.height:
            bmi = user.weight / ((user.height / 100) ** 2)
        
        # Identify conditions
        conditions = []
        if metrics.fasting_glucose and metrics.fasting_glucose > 126:
            conditions.append("diabetes")
        if metrics.hba1c and metrics.hba1c > 6.5:
            conditions.append("diabetes")
        if metrics.systolic_bp and metrics.systolic_bp > 140:
            conditions.append("hypertension")
        if metrics.total_cholesterol and metrics.total_cholesterol > 200:
            conditions.append("high cholesterol")
        if bmi and bmi > 30:
            conditions.append("obesity")
        if metrics.tsh and (metrics.tsh < 0.4 or metrics.tsh > 4.0):
            conditions.append("thyroid disorder")
        
        conditions_text = ", ".join(conditions) if conditions else "none"
        
        prompt = f"""You are an expert nutritionist and dietitian. Create a personalized 7-day diet plan based on the following profile:

**User Profile:**
- Age: {user.age} years
- Gender: {user.gender}
- Weight: {user.weight} kg
- Height: {user.height} cm
- BMI: {f'{bmi:.1f}' if bmi else 'N/A'}
- Activity Level: {user.activity_level}
- Goal: {user.goal}

**Health Status:**
- Medical Conditions: {conditions_text}
- Risk Level: {risk_level}

**Requirements:**
1. Create a 7-day diet plan
2. Include Breakfast, Lunch, Dinner, and 2 Snacks for each day
3. Specify food items, portions, calories, and macro breakdown (protein/carbs/fat)
4. Indian cuisine preferred but include variety

**Output JSON Structure:**
{{
  "days": [
    {{
      "day": 1,
      "total_calories": 1800,
      "meals": [
        {{
          "meal_type": "breakfast",
          "time": "8:00 AM",
          "food_items": ["item1", "item2"],
          "calories": 400,
          "protein": 20,
          "carbs": 50,
          "fat": 15,
          "instructions": "preparation notes"
        }}
      ]
    }}
  ],
  "notes": "General dietary guidelines"
}}
"""
        return prompt
    
    @classmethod
    def generate_plan(cls, user: UserInDB, metrics: HealthMetrics, risk_level: str) -> Dict:
        """Generate diet plan using Gemini"""
        prompt = cls.create_diet_plan_prompt(user, metrics, risk_level)
        
        try:
            client = get_gemini_client()
            
            config = None
            if types:
                config = types.GenerateContentConfig(
                    temperature=0.4,
                    top_p=0.95,
                    max_output_tokens=4096,
                    response_mime_type="application/json"
                )
            
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=prompt,
                config=config
            )
            
            if not response or not response.text:
                 raise Exception("Gemini returned empty response")
            
            plan_data = json.loads(response.text)
            return plan_data
            
        except Exception as e:
            print(f"Gemini Diet Gen Error: {str(e)}")
            return cls.get_fallback_plan()
    
    @staticmethod
    def get_fallback_plan() -> Dict:
        """Fallback diet plan if tool fails"""
        return {
            "days": [
                {
                    "day": i+1,
                    "total_calories": 1800,
                    "meals": [
                        {"meal_type": "breakfast", "time": "8:00 AM", "food_items": ["Oatmeal with fruits"], "calories": 350, "protein": 12, "carbs": 55, "fat": 8, "instructions": "Plain oats"},
                        {"meal_type": "lunch", "time": "1:00 PM", "food_items": ["Grilled chicken", "Brown rice"], "calories": 500, "protein": 35, "carbs": 60, "fat": 10, "instructions": "Standard prep"},
                        {"meal_type": "snack", "time": "4:00 PM", "food_items": ["Almonds"], "calories": 200, "protein": 6, "carbs": 25, "fat": 12, "instructions": "Raw"},
                        {"meal_type": "dinner", "time": "7:30 PM", "food_items": ["Grilled fish", "Broccoli"], "calories": 450, "protein": 30, "carbs": 45, "fat": 12, "instructions": "Baked"},
                        {"meal_type": "snack", "time": "9:00 PM", "food_items": ["Yogurt"], "calories": 100, "protein": 10, "carbs": 12, "fat": 2, "instructions": "Low fat"}
                    ]
                } for i in range(7)
            ],
            "notes": "Balanced maintenance plan. Consult a professional for medical specifics."
        }


class WorkoutPlanGenerator:
    """Generate personalized workout plans using Google Gemini"""
    
    @staticmethod
    def create_workout_prompt(user: UserInDB, risk_level: str) -> str:
        """Create prompt for workout plan generation"""
        
        prompt = f"""You are an expert fitness trainer. Create a personalized 7-day workout plan based on:

**User Profile:**
- Age: {user.age} years
- Gender: {user.gender}
- Weight: {user.weight} kg
- Activity Level: {user.activity_level}
- Goal: {user.goal}
- Risk Level: {risk_level}

**Requirements:**
1. Provide a mix of cardio, strength, and rest days
2. Use safe intensity for the risk level
3. Include sets, reps, and estimated calories

**Output JSON Structure:**
{{
  "days": [
    {{
      "day": 1,
      "focus": "cardio",
      "exercises": [
        {{
          "name": "Brisk Walking",
          "sets": 1,
          "reps": "30 minutes",
          "duration": "30 min",
          "calories_burned": 150,
          "instructions": "Maintain pace"
        }}
      ],
      "total_duration": 30,
      "total_calories": 150
    }}
  ],
  "notes": "Safety tips"
}}
"""
        return prompt
    
    @classmethod
    def generate_plan(cls, user: UserInDB, risk_level: str) -> Dict:
        """Generate workout plan using Gemini"""
        prompt = cls.create_workout_prompt(user, risk_level)
        
        try:
            client = get_gemini_client()
            
            config = None
            if types:
                config = types.GenerateContentConfig(
                    temperature=0.4,
                    top_p=0.95,
                    max_output_tokens=4096,
                    response_mime_type="application/json"
                )
            
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=prompt,
                config=config
            )
            
            if not response or not response.text:
                raise Exception("Gemini returned empty response")
                
            plan_data = json.loads(response.text)
            return plan_data
            
        except Exception as e:
            print(f"Gemini Workout Gen Error: {str(e)}")
            return cls.get_fallback_plan()
    
    @staticmethod
    def get_fallback_plan() -> Dict:
        """Fallback workout plan"""
        return {
            "days": [
                {
                    "day": 1,
                    "focus": "cardio",
                    "exercises": [{"name": "Walking", "sets": 1, "reps": "30 min", "duration": "30 min", "calories_burned": 150, "instructions": "Steady pace"}],
                    "total_duration": 30,
                    "total_calories": 150
                }
            ],
            "notes": "Standard safe activity. Do not overexert."
        }
