#!/usr/bin/env python3
"""
Cron Job Script: Job Scraper and Inserter
This script should run every 30 minutes to:
1. Scrape jobs from external sources
2. Insert new jobs into database
3. Map jobs to keywords
4. Trigger notification creation

IMPORTANT: You need to implement your actual job scraping logic here.
This is a template that shows the structure.
"""
import sys
import os
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from backend.app.models_test import Job, JobKeyword, JobKeywordMapping
from app.utils.job_processor import process_new_job
from datetime import datetime
from typing import List, Dict
import logging

# Setup logging
log_dir = project_root / "logs"
log_dir.mkdir(exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_dir / "cron_job_scraper.log"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)


def scrape_jobs_from_external_source() -> List[Dict]:
    """
    TODO: Implement your actual job scraping logic here.
    
    This function should:
    1. Connect to job boards/APIs
    2. Fetch new job listings
    3. Return a list of job dictionaries
    
    Example return format:
    [
        {
            'title': 'Python Developer',
            'description': 'Looking for Python developer...',
            'url': 'https://example.com/job/123',
            'keywords': ['python', 'django', 'postgresql']  # List of keyword strings
        },
        ...
    ]
    """
    # PLACEHOLDER: Replace this with your actual scraping logic
    logger.warning("=>  Using placeholder scraping function. Implement actual scraping logic!")
    
    # Example: Return empty list (no new jobs)
    # In production, this would scrape from actual sources
    return []


def get_or_create_keyword(db: Session, keyword_name: str) -> JobKeyword:
    """Get existing keyword or create new one"""
    keyword = db.query(JobKeyword).filter(
        JobKeyword.keyword == keyword_name.lower()
    ).first()
    
    if not keyword:
        keyword = JobKeyword(keyword=keyword_name.lower())
        db.add(keyword)
        db.commit()
        db.refresh(keyword)
        logger.info(f"Created new keyword: {keyword.keyword}")
    
    return keyword


def insert_job_with_keywords(
    db: Session,
    job_title: str,
    job_description: str,
    job_url: str,
    keyword_names: List[str]
) -> Job:
    """
    Insert a job and map it to keywords, then trigger notification creation.
    """
    try:
        # Step 1: Get or create keywords
        keyword_ids = []
        for keyword_name in keyword_names:
            keyword = get_or_create_keyword(db, keyword_name)
            keyword_ids.append(keyword.keyword_id)
        
        # Step 2: Check if job already exists (by URL)
        existing_job = db.query(Job).filter(
            Job.job_url == job_url,
            Job.deleted_at.is_(None)
        ).first()
        
        if existing_job:
            logger.info(f"Job already exists: {job_title} (ID: {existing_job.job_id})")
            return existing_job
        
        # Step 3: Create job
        job = Job(
            job_title=job_title,
            job_description=job_description,
            job_url=job_url,
            scraped_at=datetime.utcnow(),
            deleted_at=None
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        
        logger.info(f"=> Created job: {job.job_title} (ID: {job.job_id})")
        
        # Step 4: Map job to keywords
        for keyword_id in keyword_ids:
            # Check if mapping already exists
            existing_mapping = db.query(JobKeywordMapping).filter(
                JobKeywordMapping.job_id == job.job_id,
                JobKeywordMapping.keyword_id == keyword_id
            ).first()
            
            if not existing_mapping:
                mapping = JobKeywordMapping(
                    job_id=job.job_id,
                    keyword_id=keyword_id
                )
                db.add(mapping)
        
        db.commit()
        logger.info(f"=> Mapped job {job.job_id} to {len(keyword_ids)} keywords")
        
        # Step 5: Process notifications (create notification records)
        result = process_new_job(db, job.job_id)
        logger.info(f"=> Notification processing: {result}")
        
        return job
        
    except Exception as e:
        db.rollback()
        logger.error(f"=> Error inserting job '{job_title}': {e}")
        raise


def main():
    """Main function to run the cron job"""
    logger.info("=" * 60)
    logger.info("=> Starting Job Scraper Cron Job")
    logger.info(f"=> Time: {datetime.now()}")
    logger.info("=" * 60)
    
    db: Session = SessionLocal()
    jobs_inserted = 0
    jobs_skipped = 0
    errors = 0
    
    try:
        # Step 1: Scrape jobs from external source
        logger.info("=> Scraping jobs from external source...")
        scraped_jobs = scrape_jobs_from_external_source()
        logger.info(f"=> Found {len(scraped_jobs)} jobs from external source")
        
        if not scraped_jobs:
            logger.info("=>  No new jobs found. Exiting.")
            return
        
        # Step 2: Insert each job
        for job_data in scraped_jobs:
            try:
                job = insert_job_with_keywords(
                    db=db,
                    job_title=job_data.get('title', ''),
                    job_description=job_data.get('description', ''),
                    job_url=job_data.get('url', ''),
                    keyword_names=job_data.get('keywords', [])
                )
                
                if job:
                    jobs_inserted += 1
                else:
                    jobs_skipped += 1
                    
            except Exception as e:
                errors += 1
                logger.error(f"=> Failed to process job: {e}")
                continue
        
        # Summary
        logger.info("=" * 60)
        logger.info("=>Job Scraper Summary:")
        logger.info(f"=> Jobs Inserted: {jobs_inserted}")
        logger.info(f"   =>  Jobs Skipped: {jobs_skipped}")
        logger.info(f"   => Errors: {errors}")
        logger.info("=" * 60)
        
    except Exception as e:
        logger.error(f"=> Fatal error in job scraper: {e}", exc_info=True)
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()

