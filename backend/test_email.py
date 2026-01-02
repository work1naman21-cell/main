#!/usr/bin/env python3
"""
Test script to verify Gmail SMTP email sending
Run this to test your email configuration before setting up cron jobs
"""
import sys
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from backend.app.models_test import Recipient, Job
from app.services.email_service import send_job_notification_email
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def test_email_sending():
    """Test email sending with a sample recipient and jobs"""
    db: Session = SessionLocal()
    
    try:
        # Get first active recipient
        recipient = db.query(Recipient).filter(
            Recipient.deleted_at.is_(None)
        ).first()
        
        if not recipient:
            logger.error("=> No active recipients found in database.")
            logger.info("   Please add a recipient first through the frontend or API.")
            return False
        
        logger.info(f"=> Testing email to: {recipient.email}")
        
        # Get a few sample jobs (or create dummy ones for testing)
        jobs = db.query(Job).filter(
            Job.deleted_at.is_(None)
        ).limit(3).all()
        
        if not jobs:
            logger.warning("=>  No jobs found. Creating sample jobs for testing...")
            # Create sample jobs for testing
            from datetime import datetime
            jobs = [
                Job(
                    job_id=999,
                    job_title="Test Job 1 - Python Developer",
                    job_description="This is a test job description for Python Developer position.",
                    job_url="https://example.com/job/1",
                    scraped_at=datetime.utcnow(),
                    deleted_at=None
                ),
                Job(
                    job_id=998,
                    job_title="Test Job 2 - React Developer",
                    job_description="This is a test job description for React Developer position.",
                    job_url="https://example.com/job/2",
                    scraped_at=datetime.utcnow(),
                    deleted_at=None
                ),
            ]
        
        logger.info(f"=> Sending email with {len(jobs)} job(s)...")
        
        # Test sending email
        success = send_job_notification_email(recipient, jobs)
        
        if success:
            logger.info("=" * 60)
            logger.info("=> Email sent successfully!")
            logger.info(f"   Check inbox: {recipient.email}")
            logger.info("=" * 60)
            return True
        else:
            logger.error("=" * 60)
            logger.error("=> Email sending failed!")
            logger.error("   Check the error messages above and verify:")
            logger.error("   1. Gmail App Password is correct in .env file")
            logger.error("   2. SMTP settings are correct")
            logger.error("   3. 2-Step Verification is enabled on Gmail")
            logger.error("=" * 60)
            return False
            
    except Exception as e:
        logger.error(f"=> Error during email test: {e}", exc_info=True)
        return False
    finally:
        db.close()


if __name__ == "__main__":
    print("=" * 60)
    print("=> Gmail SMTP Email Test")
    print("=" * 60)
    print()
    
    success = test_email_sending()
    
    if success:
        print("\n=> Test completed successfully!")
        print("   Your email configuration is working correctly.")
        print("   You can now set up the cron job for automatic email sending.")
    else:
        print("\n=> Test failed!")
        print("   Please check the error messages and fix the configuration.")
        sys.exit(1)

