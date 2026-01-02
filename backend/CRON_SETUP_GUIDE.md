# Cron Job Setup Guide

## 📁 Files to Analyze for Cron/Notification System

### Core Files (Must Read)

1. **`app/utils/job_processor.py`**
   - Main entry point for processing new jobs
   - Function: `process_new_job(db, job_id)`
   - Called after inserting a job to create notifications

2. **`app/services/notification_service.py`**
   - Core notification matching logic
   - Functions:
     - `create_notifications_for_job()` - Creates notifications when job is inserted
     - `get_all_pending_notifications_grouped()` - Groups notifications by recipient
     - `mark_recipient_notifications_as_notified()` - Marks notifications as sent

3. **`app/services/email_service.py`**
   - Email sending logic
   - Functions:
     - `process_and_send_notifications()` - Processes all pending notifications and sends emails
     - `send_job_notification_email()` - Sends email to recipient (placeholder - needs implementation)

4. **`CRON_JOB_EXAMPLE.py`**
   - Example template for job scraping/insertion
   - Shows how to insert jobs and trigger notifications

### Supporting Files

5. **`app/models.py`**
   - Database models: `Job`, `Recipient`, `RecipientJobNotification`, `JobKeywordMapping`

6. **`app/database.py`**
   - Database connection setup
   - `SessionLocal()` - Used to create database sessions

7. **`app/config.py`**
   - Configuration settings (database URL, etc.)

---

## 🔄 How Cron Works in This System

### Two Types of Cron Jobs Needed

#### 1. **Job Scraping/Insertion Cron** (Every 30 minutes)
   - Scrapes jobs from external sources (job boards, APIs, etc.)
   - Inserts new jobs into database
   - Maps jobs to keywords
   - **Calls `process_new_job()`** to create notifications

#### 2. **Email Sending Cron** (Every 30 minutes)
   - Processes all pending notifications
   - Groups notifications by recipient
   - Sends emails with job listings
   - Marks notifications as 'notified'

### Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│ CRON JOB 1: Job Scraping (Every 30 min)                │
└─────────────────────────────────────────────────────────┘
                    ↓
    Scrape jobs from external sources
                    ↓
    Insert jobs into database
                    ↓
    Map jobs to keywords
                    ↓
    Call: process_new_job(db, job_id)
                    ↓
    ┌──────────────────────────────────────────┐
    │ Creates notification records             │
    │ Status: 'pending'                        │
    │ (One record per recipient-job match)     │
    └──────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ CRON JOB 2: Email Sending (Every 30 min)               │
└─────────────────────────────────────────────────────────┘
                    ↓
    Call: process_and_send_notifications(db)
                    ↓
    Get all pending notifications
                    ↓
    Group by recipient
                    ↓
    For each recipient:
        - Collect all job titles
        - Send ONE email with all jobs
        - Mark notifications as 'notified'
```

---

## ⚙️ Setting Up 30-Minute Cron Jobs

### Step 1: Create Cron Scripts

Two scripts are provided:
- `cron_job_scraper.py` - For scraping and inserting jobs
- `cron_email_sender.py` - For sending notification emails

### Step 2: Make Scripts Executable

```bash
chmod +x /var/www/html/job_bank/cron_job_scraper.py
chmod +x /var/www/html/job_bank/cron_email_sender.py
```

### Step 3: Test Scripts Manually

```bash
# Test job scraper
cd /var/www/html/job_bank
source venv/bin/activate
python cron_job_scraper.py

# Test email sender
python cron_email_sender.py
```

### Step 4: Set Up Crontab

```bash
# Open crontab editor
crontab -e

# Add these lines (runs every 30 minutes):
*/30 * * * * cd /var/www/html/job_bank && /var/www/html/job_bank/venv/bin/python /var/www/html/job_bank/cron_job_scraper.py >> /var/www/html/job_bank/logs/cron_job_scraper.log 2>&1
*/30 * * * * cd /var/www/html/job_bank && /var/www/html/job_bank/venv/bin/python /var/www/html/job_bank/cron_email_sender.py >> /var/www/html/job_bank/logs/cron_email_sender.log 2>&1
```

**Cron Schedule Explanation:**
- `*/30 * * * *` = Every 30 minutes
- `0,30 * * * *` = At minute 0 and 30 of every hour (alternative)

### Step 5: Create Logs Directory

```bash
mkdir -p /var/www/html/job_bank/logs
```

### Step 6: Verify Cron Jobs

```bash
# List your cron jobs
crontab -l

# Check cron service status
sudo systemctl status cron  # On Ubuntu/Debian
# or
sudo systemctl status crond  # On CentOS/RHEL
```

---

## 📝 Cron Schedule Examples

| Schedule | Description |
|----------|-------------|
| `*/30 * * * *` | Every 30 minutes |
| `0,30 * * * *` | At minute 0 and 30 of every hour |
| `*/15 * * * *` | Every 15 minutes |
| `0 * * * *` | Every hour (at minute 0) |
| `0 */2 * * *` | Every 2 hours |
| `0 9 * * *` | Every day at 9:00 AM |

---

## 🔍 Monitoring Cron Jobs

### Check Logs

```bash
# View job scraper logs
tail -f /var/www/html/job_bank/logs/cron_job_scraper.log

# View email sender logs
tail -f /var/www/html/job_bank/logs/cron_email_sender.log
```

### Check Cron Execution

```bash
# View system cron log
sudo tail -f /var/log/syslog | grep CRON

# Or on CentOS/RHEL
sudo tail -f /var/log/cron
```

---

## 🛠️ Troubleshooting

### Issue: Cron job not running

1. **Check cron service:**
   ```bash
   sudo systemctl status cron
   ```

2. **Check script permissions:**
   ```bash
   ls -l /var/www/html/job_bank/cron_*.py
   ```

3. **Check Python path in cron:**
   - Use full path to Python: `/var/www/html/job_bank/venv/bin/python`
   - Or add shebang: `#!/var/www/html/job_bank/venv/bin/python`

4. **Check environment variables:**
   - Cron runs with minimal environment
   - Load environment in script or use full paths

### Issue: Import errors

- Ensure virtual environment is activated in script
- Use full path to Python interpreter
- Check `PYTHONPATH` if needed

### Issue: Database connection errors

- Ensure database is accessible from cron context
- Check database credentials in `.env` file
- Verify database service is running

---

## 📋 Quick Reference

**Key Functions:**
- `process_new_job(db, job_id)` - Process new job → create notifications
- `process_and_send_notifications(db)` - Send emails for pending notifications

**Key Files:**
- `app/utils/job_processor.py` - Job processing
- `app/services/notification_service.py` - Notification matching
- `app/services/email_service.py` - Email sending

**Database Tables:**
- `jobs` - Job listings
- `recipients` - Email recipients with keyword assignments
- `recipient_job_notifications` - Notification records (status: pending/notified)

