"""
Notification Service for Recipient Job Notifications
Handles matching jobs with recipients based on keywords and creating notifications
"""
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Set
import json
from datetime import datetime
from app.models import (
    Recipient, Job, JobKeywordMapping, 
    RecipientJobNotification
)


def get_job_keyword_ids(db: Session, job_id: int) -> Set[int]:
    """Get all keyword IDs for a job"""
    mappings = db.query(JobKeywordMapping.keyword_id).filter(
        JobKeywordMapping.job_id == job_id
    ).all()
    return {m.keyword_id for m in mappings}


def get_recipient_keyword_ids(recipient: Recipient) -> Set[int]:
    """Get all keyword IDs for a recipient"""
    if not recipient.keyword_ids:
        return set()
    try:
        keyword_ids_list = json.loads(recipient.keyword_ids)
        return set(keyword_ids_list) if isinstance(keyword_ids_list, list) else set()
    except (json.JSONDecodeError, TypeError):
        return set()


def has_keyword_match(recipient: Recipient, job_keyword_ids: Set[int]) -> bool:
    """Check if recipient's keywords match job's keywords"""
    recipient_keyword_ids = get_recipient_keyword_ids(recipient)
    if not recipient_keyword_ids or not job_keyword_ids:
        return False
    # Check if there's any overlap
    return bool(recipient_keyword_ids & job_keyword_ids)


def create_notifications_for_job(db: Session, job_id: int) -> List[RecipientJobNotification]:
    """
    Create notification records for a new job based on keyword matching with recipients.
    This function should be called when a new job is inserted.
    
    Returns list of created notifications.
    """
    # Get the job
    job = db.query(Job).filter(
        and_(
            Job.job_id == job_id,
            Job.deleted_at.is_(None)
        )
    ).first()
    
    if not job:
        return []
    
    # Get job's keyword IDs
    job_keyword_ids = get_job_keyword_ids(db, job_id)
    
    if not job_keyword_ids:
        # Job has no keywords, no notifications to create
        return []
    
    # Get all active recipients
    recipients = db.query(Recipient).filter(
        Recipient.deleted_at.is_(None)
    ).all()
    
    created_notifications = []
    
    for recipient in recipients:
        # Check if recipient has keywords assigned
        recipient_keyword_ids = get_recipient_keyword_ids(recipient)
        if not recipient_keyword_ids:
            continue
        
        # Check if there's a keyword match
        if has_keyword_match(recipient, job_keyword_ids):
            # Check if notification already exists
            existing = db.query(RecipientJobNotification).filter(
                and_(
                    RecipientJobNotification.recipient_id == recipient.recipient_id,
                    RecipientJobNotification.job_id == job_id
                )
            ).first()
            
            if not existing:
                # Create new notification
                notification = RecipientJobNotification(
                    recipient_id=recipient.recipient_id,
                    job_id=job_id,
                    status='pending'
                )
                db.add(notification)
                created_notifications.append(notification)
    
    if created_notifications:
        db.commit()
        # Refresh all created notifications
        for notification in created_notifications:
            db.refresh(notification)
    
    return created_notifications


def get_pending_notifications_by_recipient(db: Session, recipient_id: int) -> List[RecipientJobNotification]:
    """Get all pending notifications for a specific recipient"""
    return db.query(RecipientJobNotification).filter(
        and_(
            RecipientJobNotification.recipient_id == recipient_id,
            RecipientJobNotification.status == 'pending'
        )
    ).order_by(RecipientJobNotification.created_at.desc()).all()


def get_all_pending_notifications_grouped(db: Session) -> dict:
    """
    Get all pending notifications grouped by recipient_id.
    Returns: {recipient_id: [notifications]}
    """
    pending = db.query(RecipientJobNotification).filter(
        RecipientJobNotification.status == 'pending'
    ).order_by(RecipientJobNotification.created_at.desc()).all()
    
    grouped = {}
    for notification in pending:
        if notification.recipient_id not in grouped:
            grouped[notification.recipient_id] = []
        grouped[notification.recipient_id].append(notification)
    
    return grouped


def mark_notifications_as_notified(db: Session, notification_ids: List[int]) -> int:
    """
    Mark notifications as notified.
    Returns number of notifications updated.
    """
    updated = db.query(RecipientJobNotification).filter(
        and_(
            RecipientJobNotification.notification_id.in_(notification_ids),
            RecipientJobNotification.status == 'pending'
        )
    ).update({
        'status': 'notified',
        'notified_at': datetime.utcnow()
    }, synchronize_session=False)
    
    db.commit()
    return updated


def mark_recipient_notifications_as_notified(db: Session, recipient_id: int) -> int:
    """
    Mark all pending notifications for a recipient as notified.
    Returns number of notifications updated.
    """
    updated = db.query(RecipientJobNotification).filter(
        and_(
            RecipientJobNotification.recipient_id == recipient_id,
            RecipientJobNotification.status == 'pending'
        )
    ).update({
        'status': 'notified',
        'notified_at': datetime.utcnow()
    }, synchronize_session=False)
    
    db.commit()
    return updated

