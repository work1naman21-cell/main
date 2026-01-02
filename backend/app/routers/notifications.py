"""
Notifications Router
Handles recipient job notifications
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from app.database import get_db
from app.models import User, Recipient, RecipientJobNotification, Job
from app.schemas import NotificationResponse, NotificationStatsResponse
from app.auth import get_current_user
from app.services.notification_service import (
    get_pending_notifications_by_recipient,
    mark_recipient_notifications_as_notified
)
from app.services.email_service import process_and_send_notifications
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/pending", response_model=List[NotificationResponse])
def get_pending_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all pending notifications for current user's recipients"""
    # Get all recipients for current user
    recipients = db.query(Recipient).filter(
        and_(
            Recipient.user_id == current_user.user_id,
            Recipient.deleted_at.is_(None)
        )
    ).all()
    
    recipient_ids = [r.recipient_id for r in recipients]
    
    if not recipient_ids:
        return []
    
    # Get pending notifications for these recipients
    notifications = db.query(RecipientJobNotification).join(
        Job, RecipientJobNotification.job_id == Job.job_id
    ).filter(
        and_(
            RecipientJobNotification.recipient_id.in_(recipient_ids),
            RecipientJobNotification.status == 'pending',
            Job.deleted_at.is_(None)
        )
    ).order_by(RecipientJobNotification.created_at.desc()).all()
    
    # Build response with job titles
    result = []
    for notification in notifications:
        job = db.query(Job).filter(Job.job_id == notification.job_id).first()
        result.append(NotificationResponse(
            notification_id=notification.notification_id,
            recipient_id=notification.recipient_id,
            job_id=notification.job_id,
            status=notification.status,
            created_at=notification.created_at,
            notified_at=notification.notified_at,
            job_title=job.job_title if job else None
        ))
    
    return result


@router.post("/process", response_model=NotificationStatsResponse)
def process_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Process all pending notifications and send emails.
    This endpoint can be called manually or by a cron job.
    Note: In production, you might want to restrict this to admin users only.
    """
    try:
        stats = process_and_send_notifications(db)
        return NotificationStatsResponse(**stats)
    except Exception as e:
        logger.error(f"Error processing notifications: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing notifications: {str(e)}"
        )


@router.post("/mark-sent/{recipient_id}", status_code=status.HTTP_200_OK)
def mark_recipient_notifications_sent(
    recipient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark all pending notifications for a recipient as sent"""
    # Verify recipient belongs to current user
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
    
    count = mark_recipient_notifications_as_notified(db, recipient_id)
    return {"message": f"Marked {count} notifications as sent", "count": count}

