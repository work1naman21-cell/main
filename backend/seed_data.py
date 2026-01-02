"""
Fresh seed data script that follows current database standards.
This script:
- Uses SQLAlchemy ORM models
- Matches exact column names from models.py
- Handles foreign key relationships properly
- Creates test data for approval workflow
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import text  # ✅ Import text for raw SQL
from app.database import SessionLocal
from app.models import (
    User, 
    Job, 
    JobKeyword, 
    UserKeyword, 
    JobKeywordMapping, 
    JobUserStatus
)
import bcrypt
from datetime import datetime

def truncate_all_tables(db):
    """Truncate all tables in correct order (respecting foreign keys)"""
    print("🗑️  Truncating all tables...")
    
    try:
        # Disable foreign key checks temporarily (PostgreSQL)
        db.execute(text("SET session_replication_role = 'replica';"))  # ✅ Use text()
        
        # Truncate in reverse dependency order
        tables = [
            "recipient_job_notifications",
            "approval_requests",
            "status_approval_requests",
            "job_user_status",
            "job_keyword_mapping",
            "user_keywords",
            "jobs",
            "job_keywords",
            "recipients",
            "users"
        ]
        
        for table in tables:
            try:
                db.execute(text(f"TRUNCATE TABLE {table} RESTART IDENTITY CASCADE;"))  # ✅ Use text()
                print(f"  ✓ Truncated {table}")
            except Exception as e:
                print(f"  ⚠ Warning: Could not truncate {table}: {e}")
        
        # Re-enable foreign key checks
        db.execute(text("SET session_replication_role = 'origin';"))  # ✅ Use text()
        db.commit()
        print("✅ All tables truncated successfully!\n")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error truncating tables: {e}\n")
        raise


def seed_database():
    """Seed the database with fresh test data"""
    db = SessionLocal()
    
    try:
        # Step 0: Truncate all tables first
        truncate_all_tables(db)
        
        print("🌱 Starting database seed...\n")
        
        # ============================================
        # 1. Create Users
        # ============================================
        print("👥 Creating users...")
        
        # Hash password (same for all test users)
        password_hash = bcrypt.hashpw("password123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Create Admin
        admin = User(
            email="admin@company.com",
            username="Admin User",
            password_hash=password_hash,
            role="admin",
            manager_id=None,
            created_at=datetime.utcnow()
        )
        db.add(admin)
        db.flush()  # Get user_id
        
        # Create Manager
        manager = User(
            email="manager@company.com",
            username="Manager User",
            password_hash=password_hash,
            role="manager",
            manager_id=None,
            created_at=datetime.utcnow()
        )
        db.add(manager)
        db.flush()  # Get user_id
        
        # Create Rep 1 (under manager)
        rep1 = User(
            email="rep1@company.com",
            username="Rep One",
            password_hash=password_hash,
            role="rep",
            manager_id=manager.user_id,
            created_at=datetime.utcnow()
        )
        db.add(rep1)
        db.flush()
        
        # Create Rep 2 (under manager)
        rep2 = User(
            email="rep2@company.com",
            username="Rep Two",
            password_hash=password_hash,
            role="rep",
            manager_id=manager.user_id,
            created_at=datetime.utcnow()
        )
        db.add(rep2)
        db.flush()
        
        db.commit()
        print(f"  ✓ Created 4 users (Admin: {admin.user_id}, Manager: {manager.user_id}, Rep1: {rep1.user_id}, Rep2: {rep2.user_id})\n")
        
        # ============================================
        # 2. Create Job Keywords
        # ============================================
        print("🔑 Creating keywords...")
        
        keywords_data = [
            "Python",
            "Django",
            "FastAPI",
            "PostgreSQL",
            "React",
            "Node.js",
            "AWS",
            "Docker",
        ]
        
        keyword_objects = {}
        for keyword_name in keywords_data:
            kw = JobKeyword(
                keyword=keyword_name,
                created_at=datetime.utcnow()
            )
            db.add(kw)
            db.flush()
            keyword_objects[keyword_name] = kw.keyword_id
        
        db.commit()
        print(f"  ✓ Created {len(keywords_data)} keywords\n")
        
        # ============================================
        # 3. Assign Keywords to Reps (Subscriptions)
        # ============================================
        print("🔗 Assigning keywords to reps...")
        
        # Rep1 subscribed to Python, Django, FastAPI
        rep1_keywords = ["Python", "Django", "FastAPI"]
        for keyword_name in rep1_keywords:
            uk = UserKeyword(
                user_id=rep1.user_id,
                keyword_id=keyword_objects[keyword_name],
                deleted_at=None
            )
            db.add(uk)
        
        # Rep2 subscribed to PostgreSQL, React, Docker
        rep2_keywords = ["PostgreSQL", "React", "Docker"]
        for keyword_name in rep2_keywords:
            uk = UserKeyword(
                user_id=rep2.user_id,
                keyword_id=keyword_objects[keyword_name],
                deleted_at=None
            )
            db.add(uk)
        
        db.commit()
        print(f"  ✓ Rep1 subscribed to: {', '.join(rep1_keywords)}")
        print(f"  ✓ Rep2 subscribed to: {', '.join(rep2_keywords)}\n")
        
        # ============================================
        # 4. Create Jobs
        # ============================================
        print("💼 Creating jobs...")
        
        jobs_data = [
            {
                "job_id": "1234567890123462",
                "job_title": "Django Backend Developer",
                "job_description": "We are looking for an experienced Django developer to build scalable web applications. Must have 3+ years of experience with Django, PostgreSQL, and REST APIs. Knowledge of Docker and AWS is a plus.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123462",
                "keyword_id": keyword_objects["Django"]
            },
            {
                "job_id": "1234567890123463",
                "job_title": "Python Full Stack Developer",
                "job_description": "Full stack developer needed for Python/React project. Must be proficient in FastAPI, React, and modern frontend frameworks. Experience with PostgreSQL required.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123463",
                "keyword_id": keyword_objects["Python"]
            },
            {
                "job_id": "1234567890123464",
                "job_title": "FastAPI Microservices Developer",
                "job_description": "Backend developer with FastAPI experience needed. Must be familiar with async programming, microservices architecture, and modern Python features. Docker experience required.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123464",
                "keyword_id": keyword_objects["FastAPI"]
            },
            {
                "job_id": "1234567890123465",
                "job_title": "PostgreSQL Database Administrator",
                "job_description": "DBA needed for PostgreSQL optimization and maintenance. Experience with query optimization, database design, and replication required. Knowledge of AWS RDS preferred.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123465",
                "keyword_id": keyword_objects["PostgreSQL"]
            },
            {
                "job_id": "1234567890123466",
                "job_title": "React Frontend Developer",
                "job_description": "React developer for modern web application. Experience with React Hooks, Redux, TypeScript, and modern CSS frameworks required. Must have portfolio of recent work.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123466",
                "keyword_id": keyword_objects["React"]
            },
            {
                "job_id": "1234567890123467",
                "job_title": "Full Stack Python/React Developer",
                "job_description": "Looking for a full stack developer with Python and React experience. Must know Django or FastAPI, PostgreSQL, and modern frontend frameworks.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123467",
                "keyword_id": keyword_objects["Python"]
            },
            {
                "job_id": "1234567890123468",
                "job_title": "DevOps Engineer - Docker & AWS",
                "job_description": "DevOps engineer needed for containerization and cloud infrastructure. Must have experience with Docker, AWS ECS, CI/CD pipelines, and infrastructure as code.",
                "job_url": "https://www.upwork.com/jobs/~021234567890123468",
                "keyword_id": keyword_objects["Docker"]
            },
        ]
        
        for job_data in jobs_data:
            job = Job(
                job_id=job_data["job_id"],
                job_title=job_data["job_title"],
                job_description=job_data["job_description"],
                job_url=job_data["job_url"],
                scraped_at=datetime.utcnow(),
                deleted_at=None,
                keyword_id=job_data["keyword_id"]
            )
            db.add(job)
        
        db.commit()
        print(f"  ✓ Created {len(jobs_data)} jobs\n")
        
        # ============================================
        # 5. Create Job-Keyword Mappings
        # ============================================
        print("🔗 Mapping jobs to keywords...")
        
        job_keyword_mappings = [
            # Django job matches Python + Django
            ("1234567890123462", ["Python", "Django"]),
            # Full Stack job matches Python + React
            ("1234567890123463", ["Python", "React", "FastAPI", "PostgreSQL"]),
            # FastAPI job matches Python + FastAPI
            ("1234567890123464", ["Python", "FastAPI", "Docker"]),
            # PostgreSQL job
            ("1234567890123465", ["PostgreSQL", "AWS"]),
            # React job
            ("1234567890123466", ["React"]),
            # Full Stack Python/React
            ("1234567890123467", ["Python", "Django", "FastAPI", "React", "PostgreSQL"]),
            # DevOps job
            ("1234567890123468", ["Docker", "AWS"]),
        ]
        
        for job_id, keywords in job_keyword_mappings:
            for keyword_name in keywords:
                if keyword_name in keyword_objects:
                    mapping = JobKeywordMapping(
                        job_id=job_id,
                        keyword_id=keyword_objects[keyword_name]
                    )
                    db.add(mapping)
        
        db.commit()
        print(f"  ✓ Created job-keyword mappings\n")
        
        # ============================================
        # 6. Create Initial Job Statuses
        # ============================================
        print("📊 Creating initial job statuses...")
        
        now = datetime.utcnow()
        
        job_statuses = [
            # Rep1 has applied to Django job
            {
                "job_id": "1234567890123462",
                "user_id": rep1.user_id,
                "status": "applied",
                "reason": None
            },
            # Rep1 has not applied to Full Stack job yet
            {
                "job_id": "1234567890123463",
                "user_id": rep1.user_id,
                "status": "not applied",
                "reason": None
            },
            # Rep2 has not applied to PostgreSQL job
            {
                "job_id": "1234567890123465",
                "user_id": rep2.user_id,
                "status": "not applied",
                "reason": None
            },
        ]
        
        for status_data in job_statuses:
            status = JobUserStatus(
                job_id=status_data["job_id"],
                user_id=status_data["user_id"],
                status=status_data["status"],
                reason=status_data["reason"],
                updated_at=now
            )
            db.add(status)
        
        db.commit()
        print(f"  ✓ Created {len(job_statuses)} initial job statuses\n")
        
        # ============================================
        # Summary
        # ============================================
        print("\n" + "="*60)
        print("✅ Database seeded successfully!")
        print("="*60)
        
        print("\n📧 Login Credentials:")
        print("   Admin:   admin@company.com / password123")
        print("   Manager: manager@company.com / password123")
        print("   Rep1:    rep1@company.com / password123")
        print("   Rep2:    rep2@company.com / password123")
        
        print("\n📊 Database Summary:")
        print(f"   Users: 4 (1 admin, 1 manager, 2 reps)")
        print(f"   Keywords: {len(keywords_data)}")
        print(f"   Jobs: {len(jobs_data)}")
        print(f"   Job Statuses: {len(job_statuses)}")
        
        print("\n🧪 Test Scenarios:")
        print("   1. Login as rep1@company.com")
        print("   2. View jobs (should see Python, Django, FastAPI jobs)")
        print("   3. Open job 1234567890123462 (Django Backend Developer)")
        print("   4. Mark as 'Not Appropriate' with reason")
        print("   5. Status should change to 'pending_approval'")
        print("   6. Login as manager@company.com to approve/reject")
        
        print("\n" + "="*60 + "\n")
        
    except Exception as e:
        db.rollback()
        print(f"\n❌ Error seeding database: {e}")
        import traceback
        traceback.print_exc()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("\n🚀 Starting fresh database seed...\n")
    seed_database()
