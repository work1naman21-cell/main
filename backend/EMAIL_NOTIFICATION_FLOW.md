# Email Notification Flow - How Multiple Jobs Are Sent

## Scenario
**Recipient:** john@example.com  
**Keywords:** [1, 2, 3] → python, javascript, react

**3 New Jobs Inserted:**
- Job 25: "Python Developer" → keywords [1, 5] → matches keyword 1 (python)
- Job 26: "React Developer" → keywords [3, 6] → matches keyword 3 (react)
- Job 27: "Full Stack Developer" → keywords [2, 3] → matches keywords 2, 3 (javascript, react)

**Result:** 3 notification records created for this recipient

---

## When Notifications Are Processed

### Step 1: Group Notifications by Recipient

```python
# Get all pending notifications grouped by recipient
grouped_notifications = {
    1: [  # recipient_id = 1 (john@example.com)
        Notification(notification_id=1, recipient_id=1, job_id=25, status='pending'),
        Notification(notification_id=2, recipient_id=1, job_id=26, status='pending'),
        Notification(notification_id=3, recipient_id=1, job_id=27, status='pending'),
    ]
}
```

### Step 2: Collect All Job Titles for This Recipient

```python
# For recipient_id = 1
job_ids = [25, 26, 27]  # All job IDs from notifications

# Query jobs
jobs = [
    Job(job_id=25, job_title="Python Developer"),
    Job(job_id=26, job_title="React Developer"),
    Job(job_id=27, job_title="Full Stack Developer")
]

# Extract job titles
job_titles = [
    "Python Developer",
    "React Developer", 
    "Full Stack Developer"
]
```

### Step 3: Send ONE Email with All Job Titles

```python
# Email sent to: john@example.com
# Subject: "New Job Matches for Your Keywords"
# Body:
"""
Hello,

We found 3 new job(s) matching your keywords:

- Python Developer
- React Developer
- Full Stack Developer

[Links to jobs...]
"""
```

### Step 4: Mark All Notifications as 'notified'

```python
# All 3 notifications for this recipient are marked as 'notified'
# status changes from 'pending' → 'notified'
# notified_at timestamp is set
```

---

## Visual Flow

```
3 Jobs Inserted
    ↓
3 Notifications Created (all status='pending')
    ↓
Notification Processing Triggered
    ↓
Group by Recipient:
    Recipient 1: [notification_1, notification_2, notification_3]
    ↓
Collect Job Titles:
    ["Python Developer", "React Developer", "Full Stack Developer"]
    ↓
Send ONE Email:
    To: john@example.com
    Content: All 3 job titles listed
    ↓
Mark All 3 as 'notified'
```

---

## Key Points

✅ **ONE Email Per Recipient**: No matter how many jobs match, recipient gets ONE email  
✅ **All Job Titles Listed**: Email contains list of all matching job titles  
✅ **Batch Processing**: All pending notifications for a recipient are processed together  
✅ **Status Update**: All notifications are marked as 'notified' after email is sent  

---

## Example Email Content

```
Subject: New Job Matches for Your Keywords

Hello,

We found 3 new job(s) matching your keywords:

1. Python Developer
   [View Job →]

2. React Developer
   [View Job →]

3. Full Stack Developer
   [View Job →]

Best regards,
Job Bank Team
```

---

## Code Flow

```python
# In process_and_send_notifications():

# 1. Group notifications by recipient
grouped = {
    1: [notification_1, notification_2, notification_3]  # 3 notifications
}

# 2. For recipient_id = 1:
job_ids = [25, 26, 27]  # From the 3 notifications
jobs = [Job(25), Job(26), Job(27)]  # Fetch all jobs

# 3. Send ONE email with all jobs
send_job_notification_email(recipient, jobs)  
# → Email contains all 3 job titles

# 4. Mark all 3 notifications as notified
mark_recipient_notifications_as_notified(db, recipient_id=1)
# → All 3 notifications: status='pending' → status='notified'
```

