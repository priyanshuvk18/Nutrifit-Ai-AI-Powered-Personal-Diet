from fastapi import APIRouter, Depends, HTTPException, status
from datetime import timedelta
from ..schemas import UserCreate, UserLogin, Token, User, UserInDB
from ..database import get_users_collection
from ..auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_active_user
)
from ..config import settings

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate):
    """Register a new user"""
    users_collection = get_users_collection()
    
    # Check if user exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )
    
    # Hash password
    hashed_password = get_password_hash(user.password)
    
    # Create user document
    user_dict = user.dict(exclude={"password"})
    user_dict["hashed_password"] = hashed_password
    
    user_in_db = UserInDB(**user_dict)
    
    # Insert into database
    result = await users_collection.insert_one(user_in_db.dict(by_alias=True, exclude={"id"}))
    
    # Return created user
    created_user = await users_collection.find_one({"_id": result.inserted_id})
    created_user["id"] = str(created_user["_id"])
    
    return User(**created_user)


@router.post("/login", response_model=Token)
async def login(credentials: UserLogin):
    """Login and get access token"""
    users_collection = get_users_collection()
    
    # Find user
    user = await users_collection.find_one({"email": credentials.email})
    
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"]},
        expires_delta=access_token_expires
    )
    
    return Token(access_token=access_token, token_type="bearer")


@router.get("/me", response_model=User)
async def read_users_me(current_user: UserInDB = Depends(get_current_active_user)):
    """Get current user information"""
    # Explicitly convert to dict and ensure ID is a string
    user_dict = current_user.dict()
    user_dict["id"] = str(current_user.id)
    return user_dict


@router.put("/me/update")
async def update_user_profile(
    full_name: str = None,
    age: int = None,
    gender: str = None,
    height: float = None,
    weight: float = None,
    activity_level: str = None,
    goal: str = None,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Update user profile information"""
    from bson import ObjectId
    
    # Build update dict with only provided fields
    update_data = {}
    if full_name is not None:
        update_data["full_name"] = full_name
    if age is not None:
        update_data["age"] = age
    if gender is not None:
        update_data["gender"] = gender
    if height is not None:
        update_data["height"] = height
    if weight is not None:
        update_data["weight"] = weight
    if activity_level is not None:
        update_data["activity_level"] = activity_level
    if goal is not None:
        update_data["goal"] = goal
    
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update"
        )
    
    # Update user in database
    users_collection = get_users_collection()
    user_id = str(current_user.id)
    
    result = await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found or no changes made"
        )
    
    # Get updated user
    updated_user = await users_collection.find_one({"_id": ObjectId(user_id)})
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "email": updated_user["email"],
            "full_name": updated_user.get("full_name"),
            "age": updated_user.get("age"),
            "gender": updated_user.get("gender"),
            "height": updated_user.get("height"),
            "weight": updated_user.get("weight"),
            "activity_level": updated_user.get("activity_level"),
            "goal": updated_user.get("goal")
        }
    }
