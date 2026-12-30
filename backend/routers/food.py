from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from typing import List
import os
import shutil
from datetime import datetime
from ..schemas import UserInDB, FoodLog
from ..database import get_food_logs_collection
from ..auth import get_current_active_user
from ..config import settings
from ..ml.simple_food_classifier import get_food_classifier

router = APIRouter(tags=["food"])


@router.post("/upload-food")
async def upload_food_image(
    file: UploadFile = File(...),
    meal_type: str = "snack",
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Image recognition is temporarily unavailable until a real model is integrated."""
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=(
            "Food image recognition is temporarily unavailable. "
            "No food entry was saved. Please use food search instead."
        )
    )


@router.post("/search-food")
async def search_food_by_name(
    food_name: str,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Search the available nutrition database."""

    try:
        classifier = get_food_classifier(settings.NUTRITION_DATA_PATH)
        food_info = classifier.get_nutrition_info(food_name)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error searching food: {str(e)}"
        )

    found = bool(food_info.get("detected", False))

    nutrition = None
    if found:
        nutrition = {
            "calories": food_info["calories"],
            "protein_g": food_info["protein_g"],
            "carbs_g": food_info["carbs_g"],
            "fat_g": food_info["fat_g"],
            "serving_size": food_info.get("serving_size", "1 serving")
        }

    return {
        "food_name": food_info["food_name"],
        "nutrition": nutrition,
        "category": food_info.get("category", "Unknown"),
        "found": found,
        "message": None if found else "Food not found in the available nutrition database."
    }


@router.post("/log-meal")
async def log_meal_manually(
    food_name: str,
    meal_type: str,
    calories: int,
    protein: float = 0,
    carbs: float = 0,
    fat: float = 0,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Manually log a meal"""
    
    user_id = str(current_user.id)
    
    # Create food log entry
    food_log = FoodLog(
        user_id=user_id,
        meal_type=meal_type,
        food_name=food_name,
        calories=calories,
        protein=protein,
        carbs=carbs,
        fat=fat
    )
    
    # Save to database
    food_logs_collection = get_food_logs_collection()
    result = await food_logs_collection.insert_one(food_log.dict(by_alias=True, exclude={"id"}))
    
    return {
        "log_id": str(result.inserted_id),
        "message": "Meal logged successfully"
    }


@router.get("/food-logs")
async def get_user_food_logs(
    date: str = None,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Get user's food logs"""
    
    user_id = str(current_user.id)
    food_logs_collection = get_food_logs_collection()
    
    # Query filter
    query = {"user_id": user_id}
    
    if date:
        # Filter by date (format: YYYY-MM-DD)
        from datetime import datetime as dt
        start_date = dt.strptime(date, "%Y-%m-%d")
        end_date = dt.strptime(date, "%Y-%m-%d").replace(hour=23, minute=59, second=59)
        query["date"] = {"$gte": start_date, "$lte": end_date}
    
    # Get logs
    import json
    logs = []
    async for log in food_logs_collection.find(query).sort("date", -1).limit(50):
        # Convert all fields to JSON-safe formats using the default=str trick
        # This handles ObjectId, datetime, and other MongoDB types correctly
        safe_log = json.loads(json.dumps(log, default=str))
        
        # Ensure 'id' exists and '_id' is removed (consistency with frontend)
        if "_id" in safe_log:
            safe_log["id"] = safe_log["_id"]
            del safe_log["_id"]
            
        logs.append(safe_log)
    
    # Calculate totals
    total_calories = sum(log.get('calories', 0) for log in logs)
    total_protein = sum(float(log.get('protein', 0)) for log in logs)
    total_carbs = sum(float(log.get('carbs', 0)) for log in logs)
    total_fat = sum(float(log.get('fat', 0)) for log in logs)
    
    return {
        "logs": logs,
        "summary": {
            "total_calories": total_calories,
            "total_protein": total_protein,
            "total_carbs": total_carbs,
            "total_fat": total_fat,
            "meal_count": len(logs)
        }
    }


@router.delete("/food-logs/{log_id}")
async def delete_food_log(
    log_id: str,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Delete a food log entry"""
    
    from bson import ObjectId
    user_id = str(current_user.id)
    food_logs_collection = get_food_logs_collection()
    
    result = await food_logs_collection.delete_one({
        "_id": ObjectId(log_id),
        "user_id": user_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Food log not found")
    
    return {"message": "Food log deleted successfully"}
