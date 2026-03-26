from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict, Any
from datetime import datetime, timedelta
from bson import ObjectId
import json # Import standard json

from ..schemas import DiseaseReport, OutbreakAlert, UserInDB
from ..database import (
    get_disease_reports_collection,
    get_outbreak_alerts_collection
)
from ..auth import get_current_active_user
# Import the OutbreakDetector class (adjust import path if needed)
# Since we are inside routers, and ml is sibling of routers:
from ..ml.outbreak_detector import OutbreakDetector

router = APIRouter(tags=["outbreak"])

@router.post("/outbreak/report")
async def report_disease_case(
    report: DiseaseReport,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """
    Submit a new disease report.
    Triggers outbreak detection logic.
    """
    reports_collection = get_disease_reports_collection()
    alerts_collection = get_outbreak_alerts_collection()
    
    # Insert the new report
    report_dict = report.dict(by_alias=True, exclude={"id"})
    result = await reports_collection.insert_one(report_dict)
    
    # Run Outbreak Detection Logic
    # 1. Fetch recent reports for this location and disease type
    # For now, let's just fetch all reports for simplicity in hackathon context
    # In production, use geospatial queries
    
    # We need to fetch data to run the detector
    all_reports_cursor = reports_collection.find({})
    all_reports = []
    async for r in all_reports_cursor:
        r["id"] = str(r["_id"]) 
        # Ensure reported_at is datetime
        if isinstance(r.get("reported_at"), str):
             try:
                 r["reported_at"] = datetime.fromisoformat(r["reported_at"].replace("Z", "+00:00"))
             except:
                 pass
        all_reports.append(r)

    detector = OutbreakDetector()
    new_alerts = detector.detect_spikes(all_reports)
    
    # NEW: Enhanced analysis
    disease_type = report.disease_type
    location = report.location
    relevant_reports = [r for r in all_reports if r.get("disease_type") == disease_type and r.get("location") == location]
    
    trends = {}
    predictions = {}
    
    # Save alerts if any
    saved_alerts = []
    for alert in new_alerts:
        # Check if recent alert already exists for this location/disease to avoid spam
        existing_alert = await alerts_collection.find_one({
            "location": alert["location"],
            "disease_type": alert["disease_type"],
            "detected_at": {"$gt": datetime.utcnow() - timedelta(days=1)} 
        })
        
        if not existing_alert:
            alert_doc = OutbreakAlert(**alert)
            res = await alerts_collection.insert_one(alert_doc.dict(by_alias=True, exclude={"id"}))
            saved_alerts.append(str(res.inserted_id))

    return {
        "status": "success",
        "report_id": str(result.inserted_id),
        "new_alerts_generated": len(saved_alerts),
        "analysis": {
            "trends": trends,
            "predictions": predictions
        }
    }

@router.get("/outbreak/heatmap")
async def get_heatmap_data():
    """
    Get aggregated disease data for heatmap visualization.
    Returns list of {lat, lng, intensity, disease_type}
    """
    reports_collection = get_disease_reports_collection()
    
    # Fetch all reports (optimize with date filter later)
    reports = []
    async for r in reports_collection.find({}, {"latitude": 1, "longitude": 1, "disease_type": 1, "severity": 1}):
        intensity = 1.0
        if r.get("severity") == "severe": intensity = 3.0
        elif r.get("severity") == "critical": intensity = 5.0
        
        reports.append({
            "lat": r["latitude"],
            "lng": r["longitude"],
            "intensity": intensity,
            "disease": r.get("disease_type", "Unknown")
        })
        
    return reports

@router.get("/outbreak/alerts")
async def get_active_alerts():
    """
    Get all active outbreak alerts.
    """
    alerts_collection = get_outbreak_alerts_collection()
    
    alerts = []
    # Fetch alerts from last 7 days
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    async for a in alerts_collection.find({"detected_at": {"$gte": seven_days_ago}}).sort("detected_at", -1):
        a["id"] = str(a["_id"])
        del a["_id"]
        alerts.append(json.loads(json.dumps(a, default=str)))
        
    return alerts
