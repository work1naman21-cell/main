#!/usr/bin/env python3
"""
Cron Job Script: Email Notification Sender
This script should run every 30 minutes to:
1. Get all pending notifications
2. Group them by recipient
3. Send emails with job listings
4. Mark notifications as 'notified'

IMPORTANT: Make sure email sending is implemented in app/services/email_service.py
"""
import sys
import os
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.database import SessionLocal
from app.services.email_service import process_and_send_notifications
from datetime import datetime
import logging

# Setup logging
log_dir = project_root / "logs"
log_dir.mkdir(exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_dir / "cron_email_sender.log"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)


def main():
    """Main function to run the email sender cron job"""
    logger.info("=" * 60)
    logger.info(" => Starting Email Notification Sender Cron Job")
    logger.info(f" => Time: {datetime.now()}")
    logger.info("=" * 60)
    
    db: Session = SessionLocal()
    
    try:
        # Process and send all pending notifications
        result = process_and_send_notifications(db)
        
        # Log results
        logger.info("=" * 60)
        logger.info(" =>Email Sender Summary:")
        logger.info(f"   => Recipients Processed: {result.get('recipients_processed', 0)}")
        logger.info(f"   => Emails Sent: {result.get('emails_sent', 0)}")
        logger.info(f"   => Emails Failed: {result.get('emails_failed', 0)}")
        logger.info(f"   => Notifications Marked: {result.get('notifications_marked', 0)}")
        logger.info("=" * 60)
        
        if result.get('emails_sent', 0) > 0:
            logger.info("=> Email notification job completed successfully")
        elif result.get('recipients_processed', 0) == 0:
            logger.info("=>  No pending notifications to process")
        else:
            logger.warning("=>  Some emails failed to send. Check logs for details.")
        
    except Exception as e:
        logger.error(f" => Fatal error in email sender: {e}", exc_info=True)
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()

