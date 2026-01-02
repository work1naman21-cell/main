"""
Utility functions for processing jobs when they are inserted.
This should be called by your cron job when inserting new jobs.
"""
from sqlalchemy.orm import Session
from app.services.notification_service import create_notifications_for_job
import logging

logger = logging.getLogger(__name__)


def process_new_job(db: Session, job_id: int) -> dict:
    """
    Process a newly inserted job:
    1. Create notifications for matching recipients
    2. Return statistics
    
    This function should be called after inserting a job and its keyword mappings.
    
    Example usage in cron job:
    ```python
    # After inserting job and mappings
    job = Job(...)
    db.add(job)
    db.commit()
    db.refresh(job)
    
    # Create keyword mappings
    for keyword_id in job_keyword_ids:
        mapping = JobKeywordMapping(job_id=job.job_id, keyword_id=keyword_id)
        db.add(mapping)
    db.commit()
    
    # Process notifications
    result = process_new_job(db, job.job_id)
    ```
    """
    try:
        notifications = create_notifications_for_job(db, job_id)
        logger.info(f"=> [JOB_PROCESSOR] Created {len(notifications)} notifications for job {job_id}")
        return {
            'job_id': job_id,
            'notifications_created': len(notifications),
            'success': True
        }
    except Exception as e:
        logger.error(f"=> [JOB_PROCESSOR] Error processing job {job_id}: {e}")
        return {
            'job_id': job_id,
            'notifications_created': 0,
            'success': False,
            'error': str(e)
        }

