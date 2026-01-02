from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime
import json
from app.database import get_db
from app.models import Recipient, User
from app.schemas import RecipientCreate, RecipientResponse, RecipientUpdate
from app.auth import get_current_user

router = APIRouter(prefix="/recipients", tags=["Recipients"])


@router.get("", response_model=list[RecipientResponse])
def get_recipients(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all recipients for the current user"""
    recipients = db.query(Recipient).filter(
        and_(
            Recipient.user_id == current_user.user_id,
            Recipient.deleted_at.is_(None)
        )
    ).order_by(Recipient.created_at.desc()).all()
    
    # Convert keyword_ids from JSON string to list
    result = []
    for recipient in recipients:
        recipient_dict = {
            "recipient_id": recipient.recipient_id,
            "email": recipient.email,
            "name": recipient.name,
            "created_at": recipient.created_at,
            "keyword_ids": json.loads(recipient.keyword_ids) if recipient.keyword_ids else []
        }
        result.append(RecipientResponse(**recipient_dict))
    
    return result


@router.post("", response_model=RecipientResponse, status_code=status.HTTP_201_CREATED)
def create_recipient(
    recipient_data: RecipientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new recipient for the current user"""
    # Check if recipient with same email already exists for this user (not deleted)
    existing = db.query(Recipient).filter(
        and_(
            Recipient.user_id == current_user.user_id,
            Recipient.email == recipient_data.email.lower(),
            Recipient.deleted_at.is_(None)
        )
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Recipient with this email already exists"
        )
    
    # Check if recipient exists but is soft-deleted, restore it
    deleted_recipient = db.query(Recipient).filter(
        and_(
            Recipient.user_id == current_user.user_id,
            Recipient.email == recipient_data.email.lower(),
            Recipient.deleted_at.isnot(None)
        )
    ).first()
    
    if deleted_recipient:
        deleted_recipient.deleted_at = None
        if recipient_data.name:
            deleted_recipient.name = recipient_data.name
        if recipient_data.keyword_ids:
            deleted_recipient.keyword_ids = json.dumps(recipient_data.keyword_ids)
        db.commit()
        db.refresh(deleted_recipient)
        return RecipientResponse(
            recipient_id=deleted_recipient.recipient_id,
            email=deleted_recipient.email,
            name=deleted_recipient.name,
            keyword_ids=json.loads(deleted_recipient.keyword_ids) if deleted_recipient.keyword_ids else [],
            created_at=deleted_recipient.created_at
        )
    
    # Create new recipient
    keyword_ids_json = json.dumps(recipient_data.keyword_ids) if recipient_data.keyword_ids else None
    new_recipient = Recipient(
        user_id=current_user.user_id,
        email=recipient_data.email.lower(),
        name=recipient_data.name,
        keyword_ids=keyword_ids_json
    )
    
    db.add(new_recipient)
    db.commit()
    db.refresh(new_recipient)
    
    return RecipientResponse(
        recipient_id=new_recipient.recipient_id,
        email=new_recipient.email,
        name=new_recipient.name,
        keyword_ids=json.loads(new_recipient.keyword_ids) if new_recipient.keyword_ids else [],
        created_at=new_recipient.created_at
    )


@router.put("/{recipient_id}", response_model=RecipientResponse)
def update_recipient(
    recipient_id: int,
    recipient_data: RecipientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a recipient for the current user"""
    recipient = db.query(Recipient).filter(
        and_(
            Recipient.recipient_id == recipient_id,
            Recipient.user_id == current_user.user_id,
            Recipient.deleted_at.is_(None)
        )
    ).first()
    
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Update fields if provided
    if recipient_data.email is not None:
        recipient.email = recipient_data.email.lower()
    if recipient_data.name is not None:
        recipient.name = recipient_data.name
    if recipient_data.keyword_ids is not None:
        recipient.keyword_ids = json.dumps(recipient_data.keyword_ids) if recipient_data.keyword_ids else None
    
    db.commit()
    db.refresh(recipient)
    
    return RecipientResponse(
        recipient_id=recipient.recipient_id,
        email=recipient.email,
        name=recipient.name,
        keyword_ids=json.loads(recipient.keyword_ids) if recipient.keyword_ids else [],
        created_at=recipient.created_at
    )


@router.delete("/{recipient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_recipient(
    recipient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Soft delete a recipient for the current user"""
    recipient = db.query(Recipient).filter(
        and_(
            Recipient.recipient_id == recipient_id,
            Recipient.user_id == current_user.user_id,
            Recipient.deleted_at.is_(None)
        )
    ).first()
    
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Soft delete
    recipient.deleted_at = datetime.utcnow()
    db.commit()
    
    return None

