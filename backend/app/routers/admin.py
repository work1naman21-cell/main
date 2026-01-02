# app/routers/admin.py
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import User
from app.auth import get_current_user, get_password_hash
from app.auth_helpers import get_current_manager_or_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


# Auth Guard
def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    """Admin-only dependency"""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admins only"
        )
    return current_user


# Schemas
class ManagerCreate(BaseModel):
    email: EmailStr
    username: str
    password: str


class ManagerUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    password: Optional[str] = None


class ManagerResponse(BaseModel):
    user_id: int
    email: str
    username: str
    role: str
    rep_count: int

    class Config:
        from_attributes = True


class RepCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    manager_id: int


class RepUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    password: Optional[str] = None
    manager_id: Optional[int] = None


class RepReassign(BaseModel):
    manager_id: int


class RepResponse(BaseModel):
    user_id: int
    email: str
    username: str
    role: str
    manager_id: Optional[int]
    manager_name: Optional[str] = None
    manager_email: Optional[str] = None

    class Config:
        from_attributes = True


# ========== MANAGER ENDPOINTS ==========

@router.get("/managers", response_model=List[ManagerResponse])
def get_managers(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """List all managers with their rep counts"""
    managers = db.query(User).filter(User.role == "manager").all()
    
    result = []
    for manager in managers:
        rep_count = db.query(func.count(User.user_id)).filter(
            User.role == "rep",
            User.manager_id == manager.user_id
        ).scalar() or 0
        
        result.append({
            "user_id": manager.user_id,
            "email": manager.email,
            "username": manager.username,
            "role": manager.role,
            "rep_count": rep_count
        })
    
    return result


@router.post("/managers", response_model=ManagerResponse, status_code=status.HTTP_201_CREATED)
def create_manager(
    manager_data: ManagerCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Create a new manager"""
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == manager_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create manager
    hashed_password = get_password_hash(manager_data.password)
    new_manager = User(
        email=manager_data.email,
        username=manager_data.username,
        password_hash=hashed_password,
        role="manager"
    )
    db.add(new_manager)
    db.commit()
    db.refresh(new_manager)
    
    return {
        "user_id": new_manager.user_id,
        "email": new_manager.email,
        "username": new_manager.username,
        "role": new_manager.role,
        "rep_count": 0
    }


@router.put("/managers/{manager_id}", response_model=ManagerResponse)
def update_manager(
    manager_id: int,
    manager_data: ManagerUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Update a manager"""
    manager = db.query(User).filter(
        User.user_id == manager_id,
        User.role == "manager"
    ).first()
    
    if not manager:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manager not found"
        )
    
    # Check email uniqueness if updating email
    if manager_data.email and manager_data.email != manager.email:
        existing_user = db.query(User).filter(User.email == manager_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        manager.email = manager_data.email
    
    if manager_data.username:
        manager.username = manager_data.username
    
    if manager_data.password:
        manager.password_hash = get_password_hash(manager_data.password)
    
    db.commit()
    db.refresh(manager)
    
    rep_count = db.query(func.count(User.user_id)).filter(
        User.role == "rep",
        User.manager_id == manager.user_id
    ).scalar() or 0
    
    return {
        "user_id": manager.user_id,
        "email": manager.email,
        "username": manager.username,
        "role": manager.role,
        "rep_count": rep_count
    }


@router.delete("/managers/{manager_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_manager(
    manager_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Delete/deactivate a manager (soft delete by setting role or hard delete)"""
    manager = db.query(User).filter(
        User.user_id == manager_id,
        User.role == "manager"
    ).first()
    
    if not manager:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manager not found"
        )
    
    # Check if manager has reps
    rep_count = db.query(func.count(User.user_id)).filter(
        User.role == "rep",
        User.manager_id == manager_id
    ).scalar() or 0
    
    if rep_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete manager with {rep_count} assigned rep(s). Please reassign reps first."
        )
    
    # Hard delete (or you could implement soft delete)
    db.delete(manager)
    db.commit()
    
    return None


# ========== REP ENDPOINTS ==========

@router.get("/reps", response_model=List[RepResponse])
def get_reps(
    manager_id: Optional[int] = Query(None, description="Filter by manager ID"),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """List all reps, optionally filtered by manager"""
    query = db.query(User).filter(User.role == "rep")
    
    if manager_id:
        query = query.filter(User.manager_id == manager_id)
    
    reps = query.all()
    
    result = []
    for rep in reps:
        manager = None
        if rep.manager_id:
            manager = db.query(User).filter(User.user_id == rep.manager_id).first()
        
        result.append({
            "user_id": rep.user_id,
            "email": rep.email,
            "username": rep.username,
            "role": rep.role,
            "manager_id": rep.manager_id,
            "manager_name": manager.username if manager else None,
            "manager_email": manager.email if manager else None
        })
    
    return result


@router.post("/reps", response_model=RepResponse, status_code=status.HTTP_201_CREATED)
def create_rep(
    rep_data: RepCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Create a new rep with manager assignment"""
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == rep_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Verify manager exists
    manager = db.query(User).filter(
        User.user_id == rep_data.manager_id,
        User.role == "manager"
    ).first()
    
    if not manager:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manager not found"
        )
    
    # Create rep
    hashed_password = get_password_hash(rep_data.password)
    new_rep = User(
        email=rep_data.email,
        username=rep_data.username,
        password_hash=hashed_password,
        role="rep",
        manager_id=rep_data.manager_id
    )
    db.add(new_rep)
    db.commit()
    db.refresh(new_rep)
    
    return {
        "user_id": new_rep.user_id,
        "email": new_rep.email,
        "username": new_rep.username,
        "role": new_rep.role,
        "manager_id": new_rep.manager_id,
        "manager_name": manager.username,
        "manager_email": manager.email
    }


@router.put("/reps/{rep_id}", response_model=RepResponse)
def update_rep(
    rep_id: int,
    rep_data: RepUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Update a rep"""
    rep = db.query(User).filter(
        User.user_id == rep_id,
        User.role == "rep"
    ).first()
    
    if not rep:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rep not found"
        )
    
    # Check email uniqueness if updating email
    if rep_data.email and rep_data.email != rep.email:
        existing_user = db.query(User).filter(User.email == rep_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        rep.email = rep_data.email
    
    if rep_data.username:
        rep.username = rep_data.username
    
    if rep_data.password:
        rep.password_hash = get_password_hash(rep_data.password)
    
    if rep_data.manager_id is not None:
        # Verify manager exists
        manager = db.query(User).filter(
            User.user_id == rep_data.manager_id,
            User.role == "manager"
        ).first()
        
        if not manager:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Manager not found"
            )
        rep.manager_id = rep_data.manager_id
    
    db.commit()
    db.refresh(rep)
    
    manager = None
    if rep.manager_id:
        manager = db.query(User).filter(User.user_id == rep.manager_id).first()
    
    return {
        "user_id": rep.user_id,
        "email": rep.email,
        "username": rep.username,
        "role": rep.role,
        "manager_id": rep.manager_id,
        "manager_name": manager.username if manager else None,
        "manager_email": manager.email if manager else None
    }


@router.patch("/reps/{rep_id}/reassign", response_model=RepResponse)
def reassign_rep(
    rep_id: int,
    reassign_data: RepReassign,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Reassign a rep to a new manager"""
    rep = db.query(User).filter(
        User.user_id == rep_id,
        User.role == "rep"
    ).first()
    
    if not rep:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rep not found"
        )
    
    # Verify new manager exists
    manager = db.query(User).filter(
        User.user_id == reassign_data.manager_id,
        User.role == "manager"
    ).first()
    
    if not manager:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manager not found"
        )
    
    rep.manager_id = reassign_data.manager_id
    db.commit()
    db.refresh(rep)
    
    return {
        "user_id": rep.user_id,
        "email": rep.email,
        "username": rep.username,
        "role": rep.role,
        "manager_id": rep.manager_id,
        "manager_name": manager.username,
        "manager_email": manager.email
    }

