# from fastapi import APIRouter, Depends, HTTPException, status
# from sqlalchemy.orm import Session
# from sqlalchemy import and_
# from typing import List
# from app.database import get_db
# from app.models import User, JobKeyword, UserKeyword
# from app.schemas import KeywordCreate, KeywordResponse, UserKeywordResponse
# from app.auth import get_current_user

# router = APIRouter(prefix="/keywords", tags=["Keywords"])


# @router.post("", response_model=KeywordResponse, status_code=status.HTTP_201_CREATED)
# def create_keyword(keyword_data: KeywordCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     # Check if keyword already exists
#     existing_keyword = db.query(JobKeyword).filter(JobKeyword.keyword == keyword_data.keyword.lower()).first()
    
#     if existing_keyword:
#         keyword = existing_keyword
#     else:
#         # Create new keyword
#         keyword = JobKeyword(keyword=keyword_data.keyword.lower())
#         db.add(keyword)
#         db.commit()
#         db.refresh(keyword)
    
#     # Check if user already has this keyword (active)
#     existing_user_keyword = db.query(UserKeyword).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.keyword_id == keyword.keyword_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).first()
    
#     if existing_user_keyword:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Keyword already exists in your list"
#         )
    
#     # Check if user previously had this keyword (soft-deleted) - restore it
#     deleted_user_keyword = db.query(UserKeyword).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.keyword_id == keyword.keyword_id,
#             UserKeyword.deleted_at.isnot(None)
#         )
#     ).first()
    
#     if deleted_user_keyword:
#         # Restore the soft-deleted mapping
#         deleted_user_keyword.deleted_at = None
#         db.commit()
#     else:
#         # Create new mapping
#         user_keyword = UserKeyword(
#             user_id=current_user.user_id,
#             keyword_id=keyword.keyword_id,
#             deleted_at=None
#         )
#         db.add(user_keyword)
#         db.commit()
    
#     return keyword


# @router.get("", response_model=List[UserKeywordResponse])
# def get_user_keywords(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     user_keywords = db.query(UserKeyword, JobKeyword).join(
#         JobKeyword, UserKeyword.keyword_id == JobKeyword.keyword_id
#     ).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).all()
    
#     return [UserKeywordResponse(keyword_id=keyword.keyword_id, keyword=keyword.keyword) 
#             for _, keyword in user_keywords]


# @router.put("/{keyword_id}", response_model=KeywordResponse)
# def update_keyword(keyword_id: int, keyword_data: KeywordCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     # Check if user has this keyword
#     user_keyword = db.query(UserKeyword).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.keyword_id == keyword_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not user_keyword:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Keyword not found in your list"
#         )
    
#     # Check if new keyword already exists
#     new_keyword_obj = db.query(JobKeyword).filter(JobKeyword.keyword == keyword_data.keyword.lower()).first()
    
#     if new_keyword_obj:
#         new_keyword = new_keyword_obj
#     else:
#         # Create new keyword
#         new_keyword = JobKeyword(keyword=keyword_data.keyword.lower())
#         db.add(new_keyword)
#         db.commit()
#         db.refresh(new_keyword)
    
#     # Soft delete old user keyword
#     from datetime import datetime
#     user_keyword.deleted_at = datetime.utcnow()
    
#     # Check if user already has the new keyword
#     existing_new_user_keyword = db.query(UserKeyword).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.keyword_id == new_keyword.keyword_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not existing_new_user_keyword:
#         # Add new keyword to user's list
#         new_user_keyword = UserKeyword(
#             user_id=current_user.user_id,
#             keyword_id=new_keyword.keyword_id,
#             deleted_at=None
#         )
#         db.add(new_user_keyword)
    
#     db.commit()
#     db.refresh(new_keyword)
    
#     return new_keyword


# @router.delete("/{keyword_id}", status_code=status.HTTP_204_NO_CONTENT)
# def delete_keyword(keyword_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     user_keyword = db.query(UserKeyword).filter(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.keyword_id == keyword_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not user_keyword:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Keyword not found in your list"
#         )
    
#     # Soft delete
#     from datetime import datetime
#     user_keyword.deleted_at = datetime.utcnow()
#     db.commit()
    
#     return None

# app/routers/keywords.py

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from datetime import datetime

from app.database import get_db
from app.models import User, JobKeyword, UserKeyword
from app.schemas import KeywordCreate, KeywordResponse, UserKeywordResponse
from app.auth import get_current_user

router = APIRouter(prefix="/keywords", tags=["Keywords"])


# ---------- Shared auth helpers ----------

def get_current_manager_or_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.role not in ("manager", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user


# ---------- Rep-scoped keyword management (existing behaviour) ----------

@router.post("", response_model=KeywordResponse, status_code=status.HTTP_201_CREATED)
def create_keyword(
    keyword_data: KeywordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check if keyword already exists
    existing_keyword = (
        db.query(JobKeyword)
        .filter(JobKeyword.keyword == keyword_data.keyword.lower())
        .first()
    )

    if existing_keyword:
        keyword = existing_keyword
    else:
        # Create new keyword
        keyword = JobKeyword(keyword=keyword_data.keyword.lower())
        db.add(keyword)
        db.commit()
        db.refresh(keyword)

    # Check if user already has this keyword (active)
    existing_user_keyword = (
        db.query(UserKeyword)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.keyword_id == keyword.keyword_id,
                UserKeyword.deleted_at.is_(None),
            )
        )
        .first()
    )

    if existing_user_keyword:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Keyword already exists in your list",
        )

    # Check if user previously had this keyword (soft-deleted) - restore it
    deleted_user_keyword = (
        db.query(UserKeyword)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.keyword_id == keyword.keyword_id,
                UserKeyword.deleted_at.is_not(None),
            )
        )
        .first()
    )

    if deleted_user_keyword:
        # Restore the soft-deleted mapping
        deleted_user_keyword.deleted_at = None
        db.commit()
    else:
        # Create new mapping
        user_keyword = UserKeyword(
            user_id=current_user.user_id,
            keyword_id=keyword.keyword_id,
            deleted_at=None,
        )
        db.add(user_keyword)
        db.commit()

    return keyword


@router.get("", response_model=List[UserKeywordResponse])
def get_user_keywords(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_keywords = (
        db.query(UserKeyword, JobKeyword)
        .join(JobKeyword, UserKeyword.keyword_id == JobKeyword.keyword_id)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.deleted_at.is_(None),
            )
        )
        .all()
    )

    return [
        UserKeywordResponse(keyword_id=keyword.keyword_id, keyword=keyword.keyword)
        for _, keyword in user_keywords
    ]


@router.put("/{keyword_id}", response_model=KeywordResponse)
def update_keyword(
    keyword_id: int,
    keyword_data: KeywordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check if user has this keyword
    user_keyword = (
        db.query(UserKeyword)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.keyword_id == keyword_id,
                UserKeyword.deleted_at.is_(None),
            )
        )
        .first()
    )

    if not user_keyword:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Keyword not found in your list",
        )

    # Check if new keyword already exists
    new_keyword_obj = (
        db.query(JobKeyword)
        .filter(JobKeyword.keyword == keyword_data.keyword.lower())
        .first()
    )

    if new_keyword_obj:
        new_keyword = new_keyword_obj
    else:
        # Create new keyword
        new_keyword = JobKeyword(keyword=keyword_data.keyword.lower())
        db.add(new_keyword)
        db.commit()
        db.refresh(new_keyword)

    # Soft delete old user keyword mapping
    user_keyword.deleted_at = datetime.utcnow()

    # Check if user already has the new keyword
    existing_new_user_keyword = (
        db.query(UserKeyword)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.keyword_id == new_keyword.keyword_id,
                UserKeyword.deleted_at.is_(None),
            )
        )
        .first()
    )

    if not existing_new_user_keyword:
        # Add new keyword to user's list
        new_user_keyword = UserKeyword(
            user_id=current_user.user_id,
            keyword_id=new_keyword.keyword_id,
            deleted_at=None,
        )
        db.add(new_user_keyword)

    db.commit()
    db.refresh(new_keyword)

    return new_keyword


@router.delete("/{keyword_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_keyword(
    keyword_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_keyword = (
        db.query(UserKeyword)
        .filter(
            and_(
                UserKeyword.user_id == current_user.user_id,
                UserKeyword.keyword_id == keyword_id,
                UserKeyword.deleted_at.is_(None),
            )
        )
        .first()
    )

    if not user_keyword:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Keyword not found in your list",
        )

    # Soft delete mapping
    user_keyword.deleted_at = datetime.utcnow()
    db.commit()

    return None


# ---------- Global keyword management for managers/admins ----------

# @router.get("/all", response_model=List[KeywordResponse])
# def get_all_keywords(
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     """Return all JobKeyword rows (global list)."""
#     keywords = db.query(JobKeyword).all()
#     return [
#         KeywordResponse(keyword_id=k.keyword_id, keyword=k.keyword)
#         for k in keywords
#     ]
@router.get("/all", response_model=List[KeywordResponse])
def get_all_keywords(
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    keywords = db.query(JobKeyword).all()
    return [
        KeywordResponse(
            keyword_id=k.keyword_id,
            keyword=k.keyword,
            created_at=k.created_at,  # add any other required fields
        )
        for k in keywords
    ]

@router.post("/global", response_model=KeywordResponse, status_code=status.HTTP_201_CREATED)
def create_global_keyword(
    keyword_data: KeywordCreate,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """Create a global keyword without auto-attaching to any user."""
    existing_keyword = (
        db.query(JobKeyword)
        .filter(JobKeyword.keyword == keyword_data.keyword.lower())
        .first()
    )
    if existing_keyword:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Keyword already exists",
        )

    keyword = JobKeyword(keyword=keyword_data.keyword.lower())
    db.add(keyword)
    db.commit()
    db.refresh(keyword)
    return keyword


# ✅ REMOVED: delete_global_keyword endpoint (manager-accessible)
# This endpoint was causing a critical bug where managers could delete keywords globally,
# affecting all other managers. Managers should only manage their team's keyword assignments
# via the /manager/assign-keywords endpoint, which correctly uses soft-delete on user_keywords.


# ---------- Admin-only: Global keyword deletion ----------

@router.delete("/admin/global/{keyword_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_global_keyword(
    keyword_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Admin-only: Delete a global keyword.
    This removes it from job_keywords AND soft-deletes all user assignments.
    Only admins can use this endpoint.
    """
    # Ensure only admins can use this
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete global keywords",
        )
    
    keyword = (
        db.query(JobKeyword)
        .filter(JobKeyword.keyword_id == keyword_id)
        .first()
    )
    if not keyword:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Keyword not found",
        )
    
    # First, soft-delete all user assignments
    db.query(UserKeyword).filter(
        UserKeyword.keyword_id == keyword_id,
        UserKeyword.deleted_at.is_(None),
    ).update({"deleted_at": datetime.utcnow()})
    
    # Then delete the global keyword
    db.delete(keyword)
    db.commit()
    return None
