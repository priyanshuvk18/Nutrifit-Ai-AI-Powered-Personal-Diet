from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict
from datetime import datetime, timedelta
from ..schemas import UserInDB
from ..auth import get_current_active_user
from ..database import get_database
from motor.motor_asyncio import AsyncIOMotorClient

router = APIRouter(prefix="/gamification", tags=["gamification"])


# Gamification Constants
POINTS_MEAL_LOG = 10
POINTS_WORKOUT_COMPLETE = 20
POINTS_REPORT_UPLOAD = 50
POINTS_WATER_LOG = 5
POINTS_HABIT_COMPLETE = 15
POINTS_WEEK_STREAK = 100
POINTS_MONTH_STREAK = 500

BADGES = {
    "bronze": {"name": "Bronze Member", "points_required": 100, "icon": "🥉"},
    "silver": {"name": "Silver Member", "points_required": 500, "icon": "🥈"},
    "gold": {"name": "Gold Member", "points_required": 1000, "icon": "🥇"},
    "platinum": {"name": "Platinum Member", "points_required": 2500, "icon": "💎"},
    "diamond": {"name": "Diamond Member", "points_required": 5000, "icon": "💍"},
    # Special Achievements as Badges
    "streak_7": {"name": "7 Day Healthy Streak", "points_required": 0, "icon": "🔥", "special": True},
    "protein_master": {"name": "Protein Master", "points_required": 0, "icon": "🥗", "special": True},
    "hydration_hero": {"name": "Hydration Hero", "points_required": 0, "icon": "💧", "special": True}
}

ACHIEVEMENTS = {
    "first_meal": {"name": "First Steps", "description": "Log your first meal", "points": 25, "icon": "🍽️"},
    "week_streak": {"name": "Consistent Week", "description": "7-day logging streak", "points": 100, "icon": "🔥"},
    "month_streak": {"name": "Dedication", "description": "30-day logging streak", "points": 500, "icon": "⭐"},
    "100_meals": {"name": "Century", "description": "Log 100 meals", "points": 250, "icon": "💯"},
    "first_report": {"name": "Health Conscious", "description": "Upload your first medical report", "points": 50, "icon": "📄"},
    "plan_generated": {"name": "Planner", "description": "Generate your first personalized plan", "points": 75, "icon": "📋"},
    "protein_goal": {"name": "Protein Power", "description": "Hit your protein goal 3 days in a row", "points": 50, "icon": "🏋️"},
    "water_goal": {"name": "Hydro King", "description": "Drink 3L of water in a day", "points": 30, "icon": "🌊"}
}


async def get_user_gamification(user_id: str, db: AsyncIOMotorClient):
    """Get or create user gamification data"""
    gamification = await db.gamification.find_one({"user_id": user_id})
    
    if not gamification:
        gamification = {
            "user_id": user_id,
            "total_points": 0,
            "current_streak": 0,
            "longest_streak": 0,
            "last_activity_date": None,
            "badges": [],
            "achievements": [],
            "level": 1,
            "created_at": datetime.utcnow()
        }
        await db.gamification.insert_one(gamification)
    
    return gamification


@router.get("/points")
async def get_user_points(
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get user's current points and level"""
    user_id = str(current_user.id)
    gamification = await get_user_gamification(user_id, db)
    
    # Calculate level (every 200 points = 1 level)
    level = (gamification["total_points"] // 200) + 1
    points_to_next_level = 200 - (gamification["total_points"] % 200)
    
    # Determine current badge
    current_badge = "bronze"
    for badge_key, badge_data in BADGES.items():
        if gamification["total_points"] >= badge_data["points_required"]:
            current_badge = badge_key
    
    return {
        "total_points": gamification["total_points"],
        "level": level,
        "points_to_next_level": points_to_next_level,
        "current_streak": gamification["current_streak"],
        "longest_streak": gamification["longest_streak"],
        "current_badge": current_badge,
        "badge_info": BADGES[current_badge]
    }


@router.post("/award-points")
async def award_points(
    action: str,  # meal_log, workout, report_upload, etc.
    points: int = None,
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Award points for user actions"""
    user_id = str(current_user.id)
    
    # Determine points based on action
    if points is None:
        action_points = {
            "meal_log": POINTS_MEAL_LOG,
            "workout": POINTS_WORKOUT_COMPLETE,
            "report_upload": POINTS_REPORT_UPLOAD,
            "water_log": POINTS_WATER_LOG,
            "habit_complete": POINTS_HABIT_COMPLETE,
            "week_streak": POINTS_WEEK_STREAK,
            "month_streak": POINTS_MONTH_STREAK
        }
        points = action_points.get(action, 0)
    
    # Update gamification data
    gamification = await get_user_gamification(user_id, db)
    
    new_total = gamification["total_points"] + points
    
    # Update streak
    today = datetime.utcnow().date()
    last_activity = gamification.get("last_activity_date")
    
    if last_activity:
        last_date = last_activity.date() if isinstance(last_activity, datetime) else last_activity
        days_diff = (today - last_date).days
        
        if days_diff == 1:
            # Consecutive day
            new_streak = gamification["current_streak"] + 1
        elif days_diff == 0:
            # Same day
            new_streak = gamification["current_streak"]
        else:
            # Streak broken
            new_streak = 1
    else:
        new_streak = 1
    
    longest_streak = max(gamification.get("longest_streak", 0), new_streak)
    
    await db.gamification.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "total_points": new_total,
                "current_streak": new_streak,
                "longest_streak": longest_streak,
                "last_activity_date": datetime.utcnow(),
                "level": (new_total // 200) + 1
            }
        }
    )
    
    return {
        "message": f"Awarded {points} points!",
        "points_awarded": points,
        "new_total": new_total,
        "new_streak": new_streak
    }


@router.get("/badges")
async def get_user_badges(
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get all badges and user's progress"""
    user_id = str(current_user.id)
    gamification = await get_user_gamification(user_id, db)
    
    badges_status = []
    for badge_key, badge_data in BADGES.items():
        is_unlocked = gamification["total_points"] >= badge_data["points_required"]
        badges_status.append({
            "key": badge_key,
            "name": badge_data["name"],
            "points_required": badge_data["points_required"],
            "icon": badge_data["icon"],
            "unlocked": is_unlocked
        })
    
    return {
        "badges": badges_status,
        "total_points": gamification["total_points"]
    }


@router.get("/achievements")
async def get_user_achievements(
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get all achievements and user's progress"""
    user_id = str(current_user.id)
    gamification = await get_user_gamification(user_id, db)
    
    # Get user stats for achievement progress
    from bson import ObjectId
    
    meal_count = await db.food_logs.count_documents({"user_id": user_id})
    report_count = await db.reports.count_documents({"user_id": user_id})
    plan_count = await db.plans.count_documents({"user_id": user_id})
    
    achievements_status = []
    unlocked_achievements = gamification.get("achievements", [])
    
    for achievement_key, achievement_data in ACHIEVEMENTS.items():
        is_unlocked = achievement_key in unlocked_achievements
        
        # Calculate progress
        progress = 0
        if achievement_key == "first_meal":
            progress = min(meal_count, 1) * 100
        elif achievement_key == "100_meals":
            progress = min(meal_count / 100, 1) * 100
        elif achievement_key == "week_streak":
            progress = min(gamification["current_streak"] / 7, 1) * 100
        elif achievement_key == "month_streak":
            progress = min(gamification["current_streak"] / 30, 1) * 100
        elif achievement_key == "first_report":
            progress = min(report_count, 1) * 100
        elif achievement_key == "plan_generated":
            progress = min(plan_count, 1) * 100
        elif achievement_key == "protein_goal":
            # Mocking progress for hackathon (usually would check daily stats)
            progress = 33 if meal_count > 0 else 0
        elif achievement_key == "water_goal":
            progress = 50 if meal_count > 0 else 0
        
        achievements_status.append({
            "key": achievement_key,
            "name": achievement_data["name"],
            "description": achievement_data["description"],
            "points": achievement_data["points"],
            "icon": achievement_data["icon"],
            "unlocked": is_unlocked,
            "progress": round(progress, 0)
        })
    
    return {"achievements": achievements_status}


@router.post("/unlock-achievement")
async def unlock_achievement(
    achievement_key: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Unlock an achievement and award points"""
    user_id = str(current_user.id)
    
    if achievement_key not in ACHIEVEMENTS:
        raise HTTPException(status_code=404, detail="Achievement not found")
    
    gamification = await get_user_gamification(user_id, db)
    
    if achievement_key in gamification.get("achievements", []):
        return {"message": "Achievement already unlocked"}
    
    # Award points
    achievement = ACHIEVEMENTS[achievement_key]
    new_total = gamification["total_points"] + achievement["points"]
    
    await db.gamification.update_one(
        {"user_id": user_id},
        {
            "$push": {"achievements": achievement_key},
            "$set": {
                "total_points": new_total,
                "level": (new_total // 200) + 1
            }
        }
    )
    
    return {
        "message": f"Achievement unlocked: {achievement['name']}!",
        "points_awarded": achievement["points"],
        "new_total": new_total
    }


@router.get("/leaderboard")
async def get_leaderboard(
    limit: int = 10,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get top users by points"""
    from bson import ObjectId
    
    # Get top users from gamification collection
    leaderboard = []
    async for entry in db.gamification.find().sort("total_points", -1).limit(limit):
        # Get user info
        user = await db.users.find_one({"_id": ObjectId(entry["user_id"])})
        
        if user:
            # Get current badge
            current_badge = "bronze"
            for badge_key, badge_data in BADGES.items():
                if entry["total_points"] >= badge_data["points_required"]:
                    current_badge = badge_key
            
            leaderboard.append({
                "name": user.get("full_name", "Anonymous"),
                "points": entry["total_points"],
                "level": entry.get("level", 1),
                "badge": BADGES[current_badge]["icon"],
                "streak": entry.get("current_streak", 0)
            })
    
    return {"leaderboard": leaderboard}


@router.get("/challenges")
async def get_weekly_challenges(
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Get randomized weekly health challenges"""
    challenges = [
        {"id": "ch1", "title": "Protein Master", "desc": "Consume 100g+ protein for 3 days", "points": 100, "icon": "🥗"},
        {"id": "ch2", "title": "Hydration King", "desc": "Drink 3.5L of water daily for a week", "points": 150, "icon": "💧"},
        {"id": "ch3", "title": "Early Bird", "desc": "Log your breakfast before 9 AM", "points": 50, "icon": "🌅"}
    ]
    return {"challenges": challenges}
