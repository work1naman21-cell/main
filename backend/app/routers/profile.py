# from fastapi import APIRouter, Depends
# from sqlalchemy.orm import Session
# from pydantic import BaseModel

# from app.database import get_db
# from app.models import User
# from app.auth import get_current_user

# router = APIRouter(prefix="/profile", tags=["Profile"])

# class ProfileResponse(BaseModel):
#     user_id: int
#     username: str
#     email: str
#     role: str

# @router.get("/me", response_model=ProfileResponse)
# def get_my_profile(
#     current_user: User = Depends(get_current_user),
# ):
#     """Get current user's profile"""
#     return ProfileResponse(
#         user_id=current_user.user_id,
#         username=current_user.username or current_user.email.split('@')[0],
#         email=current_user.email,
#         role=current_user.role.title()  # 'admin' -> 'Admin'
#     )

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.database import get_db
from app.models import User
from app.auth import get_current_user

router = APIRouter(prefix="/profile", tags=["Profile"])

class ProfileResponse(BaseModel):
    user_id: int
    username: str
    email: str
    role: str

class UpdateProfileRequest(BaseModel):
    username: str
    email: EmailStr

@router.get("/me", response_model=ProfileResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """Get current user's profile"""
    return ProfileResponse(
        user_id=current_user.user_id,
        username=current_user.username or current_user.email.split('@')[0],
        email=current_user.email,
        role=current_user.role.title()
    )

@router.put("/me")
def update_my_profile(
    data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update current user's profile"""
    # Check if email is already taken by another user
    existing_user = db.query(User).filter(
        User.email == data.email,
        User.user_id != current_user.user_id
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already in use")
    
    # Update user
    current_user.username = data.username
    current_user.email = data.email
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "Profile updated successfully",
        "profile": {
            "user_id": current_user.user_id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role.title()
        }
    }
