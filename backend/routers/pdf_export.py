from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from ..schemas import UserInDB
from ..auth import get_current_active_user
from ..database import get_database
from ..utils.pdf_generator import (
    generate_diet_plan_pdf,
    generate_workout_plan_pdf,
    generate_health_summary_pdf
)
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/pdf", tags=["pdf_export"])


@router.post("/export-diet-plan/{plan_id}")
async def export_diet_plan_pdf(
    plan_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Export diet plan to PDF"""
    user_id = str(current_user.id)
    
    # Get plan
    plan = await db.plans.find_one({
        "_id": ObjectId(plan_id),
        "user_id": user_id,
        "plan_type": "diet"
    })
    
    if not plan:
        raise HTTPException(status_code=404, detail="Diet plan not found")
    
    # Get user data
    user_dict = current_user.dict()
    
    # Generate PDF
    pdf_buffer = generate_diet_plan_pdf(plan, user_dict)
    
    # Return as download
    filename = f"diet_plan_{datetime.now().strftime('%Y%m%d')}.pdf"
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.post("/export-workout-plan/{plan_id}")
async def export_workout_plan_pdf(
    plan_id: str,
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Export workout plan to PDF"""
    user_id = str(current_user.id)
    
    # Get plan
    plan = await db.plans.find_one({
        "_id": ObjectId(plan_id),
        "user_id": user_id,
        "plan_type": "workout"
    })
    
    if not plan:
        raise HTTPException(status_code=404, detail="Workout plan not found")
    
    # Get user data
    user_dict = current_user.dict()
    
    # Generate PDF
    pdf_buffer = generate_workout_plan_pdf(plan, user_dict)
    
    # Return as download
    filename = f"workout_plan_{datetime.now().strftime('%Y%m%d')}.pdf"
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.post("/export-health-summary")
async def export_health_summary_pdf(
    current_user: UserInDB = Depends(get_current_active_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Export comprehensive health summary to PDF (Doctor-ready format)"""
    user_id = str(current_user.id)
    
    # Get user reports
    reports = []
    async for report in db.reports.find({"user_id": user_id}).sort("upload_date", -1).limit(5):
        reports.append(report)
    
    # Get user plans
    plans = []
    async for plan in db.plans.find({"user_id": user_id}).sort("created_at", -1).limit(2):
        plans.append(plan)
    
    # Get user data
    user_dict = current_user.dict()
    
    # Generate PDF
    pdf_buffer = generate_health_summary_pdf(user_dict, reports, plans)
    
    # Return as download
    filename = f"health_summary_{user_dict.get('full_name', 'user')}_{datetime.now().strftime('%Y%m%d')}.pdf"
    filename = filename.replace(' ', '_')
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
