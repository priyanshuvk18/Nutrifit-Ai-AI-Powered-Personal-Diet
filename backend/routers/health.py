from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from typing import List, Optional
import os
import shutil
from datetime import datetime
from bson import ObjectId
from ..schemas import (
    UserInDB,
    MedicalReport,
    HealthMetrics,
    DietPlan,
    WorkoutPlan,
    ChatMessage,
    ChatResponse
)
from ..database import (
    get_users_collection,
    get_reports_collection,
    get_plans_collection
)
from ..auth import get_current_active_user
from ..config import settings
from ..ocr.medical_ocr import MedicalOCR, HealthMetricsExtractor, calculate_bmi
from ..utils.health_analyzer import flag_abnormal_values, calculate_risk_score, get_health_recommendations
from ..ml.plan_generator import DietPlanGenerator, WorkoutPlanGenerator
from ..ml.report_analyzer import MedicalReportAnalyzer

router = APIRouter(tags=["health"])


@router.post("/upload-report")
async def upload_medical_report(
    file: UploadFile = File(...),
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Upload and process medical report"""
    
    # Validate file extension
    file_ext = file.filename.split(".")[-1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed types: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )
    
    # Create upload directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Save file
    user_id = str(current_user.id)
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"{user_id}_{timestamp}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Extract text using OCR
    try:
        extracted_text = MedicalOCR.extract_text(file_path, file_ext)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error extracting text: {str(e)}"
        )
    
    # Extract health metrics
    metrics_dict = HealthMetricsExtractor.extract_all_metrics(extracted_text)
    
    # Calculate BMI if weight and height available
    if current_user.weight and current_user.height:
        metrics_dict['bmi'] = calculate_bmi(current_user.weight, current_user.height)
    
    health_metrics = HealthMetrics(**metrics_dict)
    
    # Flag abnormal values
    abnormal_flags = flag_abnormal_values(health_metrics)
    
    # Calculate risk level
    risk_level = calculate_risk_score(health_metrics, abnormal_flags)
    
    # Perform detailed full report AI analysis
    print(f"Performing detailed AI analysis for report: {file.filename}")
    ai_analysis = MedicalReportAnalyzer.analyze_text(extracted_text)
    
    # Create medical report document
    report = MedicalReport(
        user_id=user_id,
        filename=file.filename,
        file_path=file_path,
        extracted_text=extracted_text,
        health_metrics=health_metrics,
        abnormal_flags=abnormal_flags,
        risk_level=risk_level,
        analysis_summary=ai_analysis.get("summary"),
        deficiencies=ai_analysis.get("deficiencies")
    )
    
    # Save to database
    reports_collection = get_reports_collection()
    result = await reports_collection.insert_one(report.dict(by_alias=True, exclude={"id"}))
    
    # Return report with ID
    return {
        "report_id": str(result.inserted_id),
        "extracted_metrics": health_metrics.dict(),
        "abnormal_flags": abnormal_flags,
        "risk_level": risk_level,
        "ai_analysis": ai_analysis,
        "recommendations": get_health_recommendations(health_metrics, risk_level)
    }


@router.get("/reports")
async def get_user_reports(current_user: UserInDB = Depends(get_current_active_user)):
    """Get all reports for current user"""
    import json
    reports_collection = get_reports_collection()
    user_id = str(current_user.id)
    
    reports = []
    async for report in reports_collection.find({"user_id": user_id}):
        report["id"] = str(report["_id"])
        del report["_id"]  # Remove ObjectId field
        reports.append(json.loads(json.dumps(report, default=str)))
    
    return {"reports": reports}


@router.get("/reports/{report_id}")
async def get_report(
    report_id: str,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Get specific report"""
    import json
    reports_collection = get_reports_collection()
    user_id = str(current_user.id)
    
    report = await reports_collection.find_one({
        "_id": ObjectId(report_id),
        "user_id": user_id
    })
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    report["id"] = str(report["_id"])
    del report["_id"]  # Remove ObjectId field
    return json.loads(json.dumps(report, default=str))


@router.post("/generate-plan")
async def generate_health_plan(
    report_id: str,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Generate personalized diet and workout plan"""
    from datetime import datetime
    import json
    
    # Get report
    reports_collection = get_reports_collection()
    user_id = str(current_user.id)
    
    report = await reports_collection.find_one({
        "_id": ObjectId(report_id),
        "user_id": user_id
    })
    
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Extract metrics and risk level
    health_metrics = HealthMetrics(**report["health_metrics"])
    risk_level = report["risk_level"]
    
    plans_collection = get_plans_collection()
    
    # Generate diet plan
    try:
        diet_plan_data = DietPlanGenerator.generate_plan(current_user, health_metrics, risk_level)
        
        # Ensure diet_plan_data is JSON serializable
        diet_plan_data = json.loads(json.dumps(diet_plan_data, default=str))
        
        # Create document for MongoDB
        diet_plan_doc = {
            "user_id": user_id,
            "report_id": report_id,
            "plan_type": "diet",
            "created_date": datetime.utcnow(),
            "days": diet_plan_data.get("days", []),
            "notes": diet_plan_data.get("notes", "")
        }
        
        diet_result = await plans_collection.insert_one(diet_plan_doc)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating diet plan: {str(e)}"
        )
    
    # Generate workout plan
    try:
        workout_plan_data = WorkoutPlanGenerator.generate_plan(current_user, risk_level)
        
        # Ensure workout_plan_data is JSON serializable
        workout_plan_data = json.loads(json.dumps(workout_plan_data, default=str))
        
        # Create document for MongoDB
        workout_plan_doc = {
            "user_id": user_id,
            "report_id": report_id,
            "plan_type": "workout",
            "created_date": datetime.utcnow(),
            "days": workout_plan_data.get("days", []),
            "notes": workout_plan_data.get("notes", "")
        }
        
        workout_result = await plans_collection.insert_one(workout_plan_doc)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating workout plan: {str(e)}"
        )
    
    return {
        "diet_plan_id": str(diet_result.inserted_id),
        "workout_plan_id": str(workout_result.inserted_id),
        "diet_plan": diet_plan_data,
        "workout_plan": workout_plan_data
    }


@router.get("/plans")
async def get_user_plans(current_user: UserInDB = Depends(get_current_active_user)):
    """Get all plans for current user"""
    import json
    plans_collection = get_plans_collection()
    user_id = str(current_user.id)
    
    plans = []
    async for plan in plans_collection.find({"user_id": user_id}):
        # Convert ObjectId to string
        plan["id"] = str(plan["_id"])
        del plan["_id"]  # Remove the ObjectId field
        # Ensure all nested ObjectIds are converted
        plans.append(json.loads(json.dumps(plan, default=str)))
    
    return {"plans": plans}


@router.post("/chatbot", response_model=ChatResponse)
async def chat_with_assistant(
    message: ChatMessage,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Chat with AI health assistant"""
    
    # Get user context
    user_context = message.user_context or {}
    
    # Generate response using RAG chatbot
    try:
        from ..ml.rag_chatbot import get_chatbot
        ai_chatbot = get_chatbot()
        response_text, sources = ai_chatbot.generate_response(
            message.message,
            user_context
        )
        
        return ChatResponse(
            response=response_text,
            sources=sources
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating response: {str(e)}"
        )

@router.post("/public/analyze-report")
async def public_analyze_report(
    file: UploadFile = File(...)
):
    """
    Public endpoint to analyze medical reports without login.
    Returns analysis results directly without saving to DB.
    """
    
    # Validate file extension
    file_ext = file.filename.split(".")[-1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed. Allowed types: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )
    
    # Create upload directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Save file temporarily
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"public_{timestamp}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Extract text using OCR
    try:
        extracted_text = MedicalOCR.extract_text(file_path, file_ext)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error extracting text: {str(e)}"
        )
    
    # Extract health metrics
    metrics_dict = HealthMetricsExtractor.extract_all_metrics(extracted_text)
    
    # Use default values for public analysis if not found
    health_metrics = HealthMetrics(**metrics_dict)
    
    # Flag abnormal values
    abnormal_flags = flag_abnormal_values(health_metrics)
    
    # Calculate risk level
    risk_level = calculate_risk_score(health_metrics, abnormal_flags)
    
    # Perform detailed full report AI analysis
    print(f"Performing public AI analysis for report: {file.filename}")
    ai_analysis = MedicalReportAnalyzer.analyze_text(extracted_text)
    
    # Generate simple recommendations based on analysis (stateless)
    recommendations = get_health_recommendations(health_metrics, risk_level)
    
    # Generate Diet Plan (Stateless / Mock User for generation)
    # We create a dummy user context for the generator
    mock_user = UserInDB(
        id=ObjectId(), # Fake ID
        email="guest@example.com",
        full_name="Guest User",
        hashed_password="",
        goal="maintenance", 
        activity_level="moderate",
        age=30,
        weight=70,
        height=170,
        gender="male",
        created_at=datetime.utcnow()
    )
    
    diet_plan = DietPlanGenerator.generate_plan(mock_user, health_metrics, risk_level)
    workout_plan = WorkoutPlanGenerator.generate_plan(mock_user, risk_level)

    # Return comprehensive results
    return {
        "report_analysis": {
            "summary": ai_analysis.get("summary"),
            "deficiencies": ai_analysis.get("deficiencies"),
            "disease_detection": ai_analysis.get("disease_detection", []), # Assuming analyzer returns this
            "risk_level": risk_level,
            "abnormal_flags": abnormal_flags
        },
        "diet_plan": diet_plan,
        "workout_plan": workout_plan,
        "recommendations": recommendations,
        "metrics": health_metrics.dict()
    }
