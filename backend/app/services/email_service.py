"""
Email Service for sending job notifications to recipients using Gmail SMTP
"""
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import smtplib
from datetime import datetime
from app.models import Recipient, Job, RecipientJobNotification, User
from app.services.notification_service import (
    get_all_pending_notifications_grouped,
    mark_recipient_notifications_as_notified
)
from app.config import settings
import logging

logger = logging.getLogger(__name__)


def send_job_notification_email(recipient: Recipient, jobs: List[Job], user_email: str = None) -> bool:
    """
    Send email notification to recipient with list of matching jobs using Gmail SMTP.
    CC the primary user (who added the recipient) if their email is different from recipient email.
    
    Args:
        recipient: Recipient object
        jobs: List of Job objects to include in the email
        user_email: Email of the primary user who added the recipient (optional, will be fetched if not provided)
        
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    try:
        # Check if SMTP is configured
        if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD or not settings.SMTP_FROM_EMAIL:
            logger.error("=> [EMAIL] SMTP configuration is missing!")
            logger.error("   Please configure SMTP settings in .env file:")
            logger.error("   - SMTP_USERNAME")
            logger.error("   - SMTP_PASSWORD")
            logger.error("   - SMTP_FROM_EMAIL")
            logger.warning(f"=>  [EMAIL] Skipping email to {recipient.email} - SMTP not configured")
            return False
        
        if not jobs:
            logger.warning(f"=>  [EMAIL] No jobs to send to {recipient.email}")
            return False
        
        job_titles = [job.job_title for job in jobs]
        job_count = len(jobs)
        
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"New Job Matches - {job_count} Job{'s' if job_count > 1 else ''} Found"
        msg['From'] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
        msg['To'] = recipient.email
        
        # Add CC to primary user if email is different from recipient email
        if user_email and user_email.lower() != recipient.email.lower():
            msg['Cc'] = user_email
            logger.info(f"=> [EMAIL] Adding CC to primary user: {user_email}")
        elif user_email and user_email.lower() == recipient.email.lower():
            logger.info(f"=> [EMAIL] Skipping CC - recipient email matches primary user email: {recipient.email}")
        
        # Create HTML email body
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background-color: #4A90E2;
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-radius: 5px 5px 0 0;
                }}
                .content {{
                    background-color: #f9f9f9;
                    padding: 20px;
                    border: 1px solid #ddd;
                    border-top: none;
                }}
                .job-list {{
                    list-style: none;
                    padding: 0;
                    margin: 20px 0;
                }}
                .job-item {{
                    background-color: white;
                    padding: 15px;
                    margin: 10px 0;
                    border-left: 4px solid #4A90E2;
                    border-radius: 4px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }}
                .job-title {{
                    font-size: 18px;
                    font-weight: bold;
                    color: #4A90E2;
                    margin-bottom: 8px;
                }}
                .job-description {{
                    color: #666;
                    font-size: 14px;
                    margin: 8px 0;
                }}
                .job-url {{
                    display: inline-block;
                    margin-top: 10px;
                    padding: 8px 16px;
                    background-color: #4A90E2;
                    color: white;
                    text-decoration: none;
                    border-radius: 4px;
                    font-size: 14px;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 20px;
                    padding: 15px;
                    color: #999;
                    font-size: 12px;
                    border-top: 1px solid #ddd;
                }}
                .count-badge {{
                    display: inline-block;
                    background-color: #4A90E2;
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 14px;
                    margin-left: 10px;
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>* New Job Matches Found</h1>
                <p>We found <strong>{job_count}</strong> new job{'s' if job_count > 1 else ''} matching your keywords!</p>
            </div>
            <div class="content">
                <p>Hello,</p>
                <p>We found <strong>{job_count} new job{'s' if job_count > 1 else ''}</strong> that match your selected keywords:</p>
                
                <ul class="job-list">
        """
        
        for job in jobs:
            description_preview = (job.job_description[:200] + "...") if job.job_description and len(job.job_description) > 200 else (job.job_description or "No description available")
            job_url_html = f'<a href="{job.job_url}" class="job-url" target="_blank">View Job Details →</a>' if job.job_url else '<span style="color: #999;">No URL available</span>'
            
            html_body += f"""
                    <li class="job-item">
                        <div class="job-title">{job.job_title}</div>
                        <div class="job-description">{description_preview}</div>
                        {job_url_html}
                    </li>
            """
        
        html_body += f"""
                </ul>
                
                <p>Best regards,<br>
                <strong>{settings.SMTP_FROM_NAME}</strong></p>
            </div>
            <div class="footer">
                <p>This is an automated notification. Please do not reply to this email.</p>
                <p>Sent on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}</p>
            </div>
        </body>
        </html>
        """
        
        # Create plain text version
        text_body = f"""
New Job Matches Found

Hello,

We found {job_count} new job{'s' if job_count > 1 else ''} matching your keywords:

"""
        for idx, job in enumerate(jobs, 1):
            text_body += f"{idx}. {job.job_title}\n"
            if job.job_description:
                text_body += f"   {job.job_description[:150]}...\n"
            if job.job_url:
                text_body += f"   URL: {job.job_url}\n"
            text_body += "\n"
        
        text_body += f"""
Best regards,
{settings.SMTP_FROM_NAME}

---
This is an automated notification. Please do not reply to this email.
Sent on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}
"""
        
        # Attach both versions
        part1 = MIMEText(text_body, 'plain')
        part2 = MIMEText(html_body, 'html')
        
        msg.attach(part1)
        msg.attach(part2)
        
        # Connect to Gmail SMTP server and send email
        logger.info(f"=> [EMAIL] Connecting to Gmail SMTP server...")
        logger.info(f"=> [EMAIL] SMTP_HOST: {settings.SMTP_HOST}, SMTP_PORT: {settings.SMTP_PORT}")
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()  # Enable encryption
            logger.info(f"=> [EMAIL] Logging in as {settings.SMTP_USERNAME}...")
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            # Prepare recipient list for send_message (includes To and Cc)
            recipients_list = [recipient.email]
            if 'Cc' in msg:
                recipients_list.append(msg['Cc'])
            
            logger.info(f"=> [EMAIL] Sending email to {recipient.email}...")
            if 'Cc' in msg:
                logger.info(f"=> [EMAIL] CC: {msg['Cc']}")
            server.send_message(msg, to_addrs=recipients_list)
            logger.info(f"=> [EMAIL] Successfully sent email to {recipient.email}")
            if 'Cc' in msg:
                logger.info(f"=> [EMAIL] CC sent to: {msg['Cc']}")
            logger.info(f"   Jobs included: {', '.join(job_titles)}")
        
        return True
        
    except smtplib.SMTPAuthenticationError as e:
        logger.error(f"=>[EMAIL] SMTP Authentication failed: {e}")
        logger.error("   Please check your Gmail App Password in .env file")
        return False
    except (OSError, ConnectionError) as e:
        logger.error(f"=> [EMAIL] Network error connecting to SMTP server: {e}")
        logger.error(f"   SMTP_HOST: {settings.SMTP_HOST}, SMTP_PORT: {settings.SMTP_PORT}")
        logger.error("   Please check:")
        logger.error("   1. Internet connection is available")
        logger.error("   2. SMTP_HOST and SMTP_PORT are correct")
        logger.error("   3. Firewall allows outbound connections on port 587")
        return False
    except smtplib.SMTPException as e:
        logger.error(f"=> [EMAIL] SMTP error sending to {recipient.email}: {e}")
        return False
    except Exception as e:
        logger.error(f"=> [EMAIL] Error sending notification to {recipient.email}: {e}", exc_info=True)
        return False


def process_and_send_notifications(db: Session) -> dict:
    """
    Process all pending notifications and send emails.
    This function should be called by a cron job or scheduled task.
    
    Returns: {
        'recipients_processed': int,
        'emails_sent': int,
        'emails_failed': int,
        'notifications_marked': int
    }
    """
    # Get all pending notifications grouped by recipient
    grouped_notifications = get_all_pending_notifications_grouped(db)
    
    recipients_processed = 0
    emails_sent = 0
    emails_failed = 0
    notifications_marked = 0
    
    for recipient_id, notifications in grouped_notifications.items():
        # Get recipient with user relationship
        recipient = db.query(Recipient).filter(
            Recipient.recipient_id == recipient_id
        ).first()
        
        if not recipient or recipient.deleted_at:
            continue
        
        # Get the primary user who added this recipient
        user = db.query(User).filter(
            User.user_id == recipient.user_id
        ).first()
        
        user_email = user.email if user else None
        
        # Get jobs for these notifications
        job_ids = [n.job_id for n in notifications]
        jobs = db.query(Job).filter(
            and_(
                Job.job_id.in_(job_ids),
                Job.deleted_at.is_(None)
            )
        ).all()
        
        if not jobs:
            continue
        
        # Send email with CC to primary user (if different from recipient)
        recipients_processed += 1
        success = send_job_notification_email(recipient, jobs, user_email)
        
        if success:
            # Mark notifications as notified
            count = mark_recipient_notifications_as_notified(db, recipient_id)
            notifications_marked += count
            emails_sent += 1
            logger.info(f"=> [EMAIL] Sent notification to {recipient.email}, marked {count} notifications")
        else:
            emails_failed += 1
            logger.error(f"=> [EMAIL] Failed to send notification to {recipient.email}")
    
    return {
        'recipients_processed': recipients_processed,
        'emails_sent': emails_sent,
        'emails_failed': emails_failed,
        'notifications_marked': notifications_marked
    }

