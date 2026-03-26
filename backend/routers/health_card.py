from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from bson import ObjectId
import json

from ..schemas import UserInDB, EmergencyProfile, User
from ..database import get_users_collection
from ..auth import get_current_active_user

router = APIRouter(tags=["health-card"])

@router.put("/health-card/profile")
async def update_emergency_profile(
    profile: EmergencyProfile,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """
    Update the logged-in user's emergency profile.
    """
    users_collection = get_users_collection()
    user_id = current_user.id
    
    # Update the user document with the emergency profile
    # We store it embedded in the user document for simplicity
    result = await users_collection.update_one(
        {"_id": user_id},
        {"$set": {"emergency_profile": profile.dict()}}
    )
    
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
        
    return {"message": "Emergency profile updated successfully", "profile": profile}

@router.get("/health-card/profile", response_model=EmergencyProfile)
async def get_my_emergency_profile(
    current_user: UserInDB = Depends(get_current_active_user)
):
    """
    Get the logged-in user's emergency profile.
    """
    # current_user is already Pydantic model, but it might not have the emergency_profile field 
    # if it wasn't in UserInDB schema when instance was created.
    # However, since we fetch user from DB in get_current_active_user, we can check the dict.
    
    # Actually, UserInDB schema doesn't have emergency_profile yet. 
    # So we should fetch it from DB directly to be sure, or update UserInDB schema.
    # For now, let's fetch from DB to be safe as `current_user` in Depends might be cached or incomplete.
    
    users_collection = get_users_collection()
    user = await users_collection.find_one({"_id": current_user.id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    profile_data = user.get("emergency_profile", {})
    return EmergencyProfile(**profile_data)

@router.get("/health-card/public/{user_id}")
async def get_public_emergency_info(user_id: str):
    """
    PUBLIC endpoint to fetch emergency info.
    Does NOT require authentication.
    Returns limited info (Name, Age, Blood Group, Emergency Contacts, Allergies).
    """
    if not ObjectId.is_valid(user_id):
         raise HTTPException(status_code=400, detail="Invalid User ID")
         
    users_collection = get_users_collection()
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    profile_data = user.get("emergency_profile", {})
    profile = EmergencyProfile(**profile_data)
    
    # Construct a safe public response
    # We reveal Name, Age, and Emergency Info. 
    # We do NOT reveal email, password, address, etc.
    
    public_info = {
        "full_name": user.get("full_name", "Unknown"),
        "age": user.get("age"),
        "blood_group": profile.blood_group,
        "allergies": profile.allergies,
        "medical_conditions": profile.medical_conditions,
        "current_medications": profile.current_medications,
        "organ_donor": profile.organ_donor,
        "emergency_contacts": profile.emergency_contacts,
        "insurance_provider": profile.insurance_provider,
        "insurance_policy_no": profile.insurance_policy_no
    }
    
    return public_info
