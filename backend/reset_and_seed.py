"""
Reset and re-seed the database with updated data including common keywords
"""
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from backend.app.models_test import (
    User, JobKeyword, UserKeyword, Job, JobKeywordMapping, 
    JobUserStatus, Recipient, RecipientJobNotification
)

# Import the seed function
from seed_data import seed_data

def reset_database():
    """Clear all data from the database"""
    db: Session = SessionLocal()
    try:
        print("Clearing existing data...")
        
        # Delete in order to respect foreign key constraints
        db.query(RecipientJobNotification).delete()  # Clear notifications first
        db.query(JobUserStatus).delete()
        db.query(JobKeywordMapping).delete()
        db.query(UserKeyword).delete()
        db.query(Recipient).delete()  # Clear recipients table
        db.query(Job).delete()
        db.query(JobKeyword).delete()
        db.query(User).delete()
        
        db.commit()
        print("=> Database cleared successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"=> Error clearing database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Resetting and re-seeding database...")
    reset_database()
    print("\n" + "="*50 + "\n")
    seed_data()

