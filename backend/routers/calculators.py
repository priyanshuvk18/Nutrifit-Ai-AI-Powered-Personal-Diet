from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

router = APIRouter(prefix="/calculators", tags=["calculators"])


class BMIRequest(BaseModel):
    height: float = Field(..., gt=0, description="Height in cm")
    weight: float = Field(..., gt=0, description="Weight in kg")


class BMRRequest(BaseModel):
    weight: float = Field(..., gt=0, description="Weight in kg")
    height: float = Field(..., gt=0, description="Height in cm")
    age: int = Field(..., gt=0, lt=150)
    gender: str  # 'male' or 'female'


class TDEERequest(BaseModel):
    bmr: float
    activity_level: str  # sedentary, light, moderate, active, very_active


class MacroRequest(BaseModel):
    tdee: float
    goal: str  # weight_loss, weight_gain, maintenance, muscle_gain


@router.post("/bmi")
async def calculate_bmi(data: BMIRequest):
    """Calculate Body Mass Index"""
    try:
        # Convert height to meters
        height_m = data.height / 100
        
        # Calculate BMI
        bmi = data.weight / (height_m ** 2)
        
        # Determine category
        if bmi < 18.5:
            category = "Underweight"
            health_status = "You may need to gain weight"
            color = "#f59e0b"
        elif bmi < 25:
            category = "Normal"
            health_status = "You have a healthy weight"
            color = "#10b981"
        elif bmi < 30:
            category = "Overweight"
            health_status = "You may need to lose weight"
            color = "#f59e0b"
        else:
            category = "Obese"
            health_status = "Consult a healthcare provider"
            color = "#ef4444"
        
        # Calculate ideal weight range
        ideal_min = 18.5 * (height_m ** 2)
        ideal_max = 24.9 * (height_m ** 2)
        
        return {
            "bmi": round(bmi, 1),
            "category": category,
            "health_status": health_status,
            "color": color,
            "ideal_weight_range": {
                "min": round(ideal_min, 1),
                "max": round(ideal_max, 1)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/bmr")
async def calculate_bmr(data: BMRRequest):
    """Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation"""
    try:
        # Mifflin-St Jeor Equation
        if data.gender.lower() == 'male':
            bmr = (10 * data.weight) + (6.25 * data.height) - (5 * data.age) + 5
        else:
            bmr = (10 * data.weight) + (6.25 * data.height) - (5 * data.age) - 161
        
        return {
            "bmr": round(bmr, 0),
            "description": "Calories burned at rest per day",
            "formula": "Mifflin-St Jeor Equation"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/tdee")
async def calculate_tdee(data: TDEERequest):
    """Calculate Total Daily Energy Expenditure"""
    try:
        # Activity multipliers
        multipliers = {
            "sedentary": 1.2,
            "light": 1.375,
            "moderate": 1.55,
            "active": 1.725,
            "very_active": 1.9
        }
        
        multiplier = multipliers.get(data.activity_level, 1.55)
        tdee = data.bmr * multiplier
        
        # Activity descriptions
        descriptions = {
            "sedentary": "Little or no exercise",
            "light": "Exercise 1-3 days/week",
            "moderate": "Exercise 3-5 days/week",
            "active": "Exercise 6-7 days/week",
            "very_active": "Intense exercise daily"
        }
        
        return {
            "tdee": round(tdee, 0),
            "activity_level": data.activity_level,
            "description": descriptions.get(data.activity_level, ""),
            "multiplier": multiplier
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/macros")
async def calculate_macros(data: MacroRequest):
    """Calculate macronutrient distribution"""
    try:
        # Adjust calories based on goal
        if data.goal == "weight_loss":
            calories = data.tdee - 500
            protein_ratio = 0.30
            carbs_ratio = 0.35
            fat_ratio = 0.35
        elif data.goal == "weight_gain":
            calories = data.tdee + 500
            protein_ratio = 0.25
            carbs_ratio = 0.45
            fat_ratio = 0.30
        elif data.goal == "muscle_gain":
            calories = data.tdee + 300
            protein_ratio = 0.35
            carbs_ratio = 0.40
            fat_ratio = 0.25
        else:  # maintenance
            calories = data.tdee
            protein_ratio = 0.25
            carbs_ratio = 0.45
            fat_ratio = 0.30
        
        # Calculate grams (protein = 4 cal/g, carbs = 4 cal/g, fat = 9 cal/g)
        protein_g = (calories * protein_ratio) / 4
        carbs_g = (calories * carbs_ratio) / 4
        fat_g = (calories * fat_ratio) / 9
        
        return {
            "daily_calories": round(calories, 0),
            "protein": {
                "grams": round(protein_g, 0),
                "calories": round(protein_g * 4, 0),
                "percentage": round(protein_ratio * 100, 0)
            },
            "carbs": {
                "grams": round(carbs_g, 0),
                "calories": round(carbs_g * 4, 0),
                "percentage": round(carbs_ratio * 100, 0)
            },
            "fat": {
                "grams": round(fat_g, 0),
                "calories": round(fat_g * 9, 0),
                "percentage": round(fat_ratio * 100, 0)
            },
            "goal": data.goal
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/water-intake")
async def calculate_water_intake(weight: float, activity_level: str = "moderate"):
    """Calculate daily water intake recommendation"""
    try:
        # Base calculation: 30-35 ml per kg
        base_water = weight * 33  # ml
        
        # Adjust for activity level
        multipliers = {
            "sedentary": 1.0,
            "light": 1.1,
            "moderate": 1.2,
            "active": 1.3,
            "very_active": 1.4
        }
        
        multiplier = multipliers.get(activity_level, 1.2)
        total_water_ml = base_water * multiplier
        total_water_liters = total_water_ml / 1000
        glasses = total_water_ml / 250  # 250ml per glass
        
        return {
            "daily_water_ml": round(total_water_ml, 0),
            "daily_water_liters": round(total_water_liters, 1),
            "glasses_8oz": round(glasses, 0),
            "activity_level": activity_level,
            "tip": "Drink more during exercise and hot weather"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
