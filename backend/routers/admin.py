from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict
from datetime import datetime, timedelta
from ..schemas import UserInDB
from ..database import get_users_collection, get_reports_collection, get_plans_collection, get_food_logs_collection
from ..auth import get_current_active_user

router = APIRouter(prefix="/admin", tags=["admin"])


async def get_admin_user(current_user: UserInDB = Depends(get_current_active_user)):
    """Dependency to verify admin access"""
    user_dict = current_user.dict()
    if not user_dict.get("is_admin", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


@router.get("/stats")
async def get_system_stats(admin: UserInDB = Depends(get_admin_user)):
    """Get overall system statistics"""
    
    users_collection = get_users_collection()
    reports_collection = get_reports_collection()
    plans_collection = get_plans_collection()
    food_logs_collection = get_food_logs_collection()
    
    # Count documents
    total_users = await users_collection.count_documents({})
    total_reports = await reports_collection.count_documents({})
    total_plans = await plans_collection.count_documents({})
    total_food_logs = await food_logs_collection.count_documents({})
    
    # Get recent activity (last 7 days)
    week_ago = datetime.utcnow() - timedelta(days=7)
    
    recent_users = await users_collection.count_documents({
        "created_at": {"$gte": week_ago}
    }) if "created_at" in (await users_collection.find_one({}) or {}) else 0
    
    recent_reports = await reports_collection.count_documents({
        "upload_date": {"$gte": week_ago}
    })
    
    # Calculate risk distribution
    risk_pipeline = [
        {"$group": {"_id": "$risk_level", "count": {"$sum": 1}}}
    ]
    risk_distribution = {}
    async for result in reports_collection.aggregate(risk_pipeline):
        risk_distribution[result["_id"]] = result["count"]
    
    return {
        "total_users": total_users,
        "total_reports": total_reports,
        "total_plans": total_plans,
        "total_food_logs": total_food_logs,
        "recent_activity": {
            "new_users_last_7_days": recent_users,
            "new_reports_last_7_days": recent_reports
        },
        "risk_distribution": risk_distribution
    }


@router.get("/users")
async def get_all_users(
    skip: int = 0,
    limit: int = 50,
    admin: UserInDB = Depends(get_admin_user)
):
    """Get all users with pagination"""
    
    users_collection = get_users_collection()
    reports_collection = get_reports_collection()
    
    users = []
    async for user in users_collection.find().skip(skip).limit(limit):
        user_id = str(user["_id"])
        
        # Get user's report count
        report_count = await reports_collection.count_documents({"user_id": user_id})
        
        users.append({
            "id": user_id,
            "email": user["email"],
            "full_name": user.get("full_name", "N/A"),
            "age": user.get("age"),
            "gender": user.get("gender"),
            "is_admin": user.get("is_admin", False),
            "report_count": report_count
        })
    
    total_count = await users_collection.count_documents({})
    
    return {
        "users": users,
        "total": total_count,
        "skip": skip,
        "limit": limit
    }


@router.get("/reports")
async def get_all_reports(
    skip: int = 0,
    limit: int = 50,
    risk_level: str = None,
    admin: UserInDB = Depends(get_admin_user)
):
    """Get all medical reports with pagination"""
    
    reports_collection = get_reports_collection()
    users_collection = get_users_collection()
    
    # Build query
    query = {}
    if risk_level:
        query["risk_level"] = risk_level
    
    reports = []
    async for report in reports_collection.find(query).sort("upload_date", -1).skip(skip).limit(limit):
        # Get user info
        from bson import ObjectId
        user = await users_collection.find_one({"_id": ObjectId(report["user_id"])})
        
        reports.append({
            "id": str(report["_id"]),
            "user_email": user["email"] if user else "Unknown",
            "user_name": user.get("full_name", "N/A") if user else "N/A",
            "filename": report["filename"],
            "upload_date": report["upload_date"].isoformat(),
            "risk_level": report["risk_level"],
            "extracted_text_length": len(report.get("extracted_text", "")),
            "has_metrics": bool(report.get("health_metrics"))
        })
    
    total_count = await reports_collection.count_documents(query)
    
    return {
        "reports": reports,
        "total": total_count,
        "skip": skip,
        "limit": limit
    }


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    admin: UserInDB = Depends(get_admin_user)
):
    """Delete a user and all their data"""
    
    from bson import ObjectId
    
    users_collection = get_users_collection()
    reports_collection = get_reports_collection()
    plans_collection = get_plans_collection()
    food_logs_collection = get_food_logs_collection()
    
    # Delete user's data
    await reports_collection.delete_many({"user_id": user_id})
    await plans_collection.delete_many({"user_id": user_id})
    await food_logs_collection.delete_many({"user_id": user_id})
    
    # Delete user
    result = await users_collection.delete_one({"_id": ObjectId(user_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User and all associated data deleted successfully"}


@router.put("/users/{user_id}/toggle-admin")
async def toggle_admin_status(
    user_id: str,
    admin: UserInDB = Depends(get_admin_user)
):
    """Toggle admin status for a user"""
    
    from bson import ObjectId
    
    users_collection = get_users_collection()
    
    # Get current user
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Toggle admin status
    new_admin_status = not user.get("is_admin", False)
    
    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_admin": new_admin_status}}
    )
    
    return {
        "message": f"User admin status updated",
        "is_admin": new_admin_status
    }


@router.get("/analytics")
async def get_analytics(admin: UserInDB = Depends(get_admin_user)):
    """Get detailed analytics"""
    
    reports_collection = get_reports_collection()
    food_logs_collection = get_food_logs_collection()
    
    # Health metrics analysis
    health_metrics_avg = []
    pipeline = [
        {"$match": {"health_metrics": {"$exists": True}}},
        {"$project": {
            "bmi": "$health_metrics.bmi",
            "glucose": "$health_metrics.fasting_glucose",
            "cholesterol": "$health_metrics.total_cholesterol"
        }},
        {"$group": {
            "_id": None,
            "avg_bmi": {"$avg": "$bmi"},
            "avg_glucose": {"$avg": "$glucose"},
            "avg_cholesterol": {"$avg": "$cholesterol"}
        }}
    ]
    
    async for result in reports_collection.aggregate(pipeline):
        health_metrics_avg = result
    
    # Most common foods logged
    food_pipeline = [
        {"$group": {"_id": "$food_name", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    
    top_foods = []
    async for result in food_logs_collection.aggregate(food_pipeline):
        top_foods.append({
            "food": result["_id"],
            "count": result["count"]
        })
    
    return {
        "health_metrics_averages": health_metrics_avg,
        "top_logged_foods": top_foods
    }
