"""
Example script for cron job to insert jobs and trigger notifications.
This is a template - adapt it to your actual job scraping logic.
"""
from sqlalchemy.orm import Session
from app.database import SessionLocal
from backend.app.models_test import Job, JobKeyword, JobKeywordMapping
from app.utils.job_processor import process_new_job
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def insert_job_with_keywords(
    job_title: str,
    job_description: str,
    job_url: str,
    keyword_names: List[str]  # List of keyword strings like ['python', 'javascript']
):
    """
    Insert a new job with keywords and automatically create notifications.
    
    This function:
    1. Creates or finds keywords
    2. Creates the job
    3. Maps job to keywords
    4. Triggers notification creation for matching recipients
    """
    db: Session = SessionLocal()
    try:
        # Step 1: Get or create keywords
        keyword_ids = []
        for keyword_name in keyword_names:
            keyword = db.query(JobKeyword).filter(
                JobKeyword.keyword == keyword_name.lower()
            ).first()
            
            if not keyword:
                keyword = JobKeyword(keyword=keyword_name.lower())
                db.add(keyword)
                db.commit()
                db.refresh(keyword)
            
            keyword_ids.append(keyword.keyword_id)
        
        # Step 2: Create job
        job = Job(
            job_title=job_title,
            job_description=job_description,
            job_url=job_url,
            deleted_at=None
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        
        logger.info(f"Created job: {job.job_title} (ID: {job.job_id})")
        
        # Step 3: Map job to keywords
        for keyword_id in keyword_ids:
            mapping = JobKeywordMapping(
                job_id=job.job_id,
                keyword_id=keyword_id
            )
            db.add(mapping)
        db.commit()
        
        logger.info(f"Mapped job {job.job_id} to {len(keyword_ids)} keywords")
        
        # Step 4: Process notifications
        result = process_new_job(db, job.job_id)
        logger.info(f"Notification processing result: {result}")
        
        return job
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error inserting job: {e}")
        raise
    finally:
        db.close()


# Example usage:
if __name__ == "__main__":
    # Example: Insert a job
    job = insert_job_with_keywords(
        job_title="Senior Python Developer",
        job_description="Looking for experienced Python developer...",
        job_url="https://example.com/jobs/python-dev",
        keyword_names=["python", "javascript", "react"]
    )
    print(f"Job inserted: {job.job_id}")

