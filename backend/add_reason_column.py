#!/usr/bin/env python3
"""
Script to add 'reason' column to job_user_status table
"""
from sqlalchemy import text
from app.database import engine

def add_reason_column():
    """Add reason column to job_user_status table"""
    try:
        with engine.connect() as conn:
            # Add the column
            conn.execute(text("ALTER TABLE job_user_status ADD COLUMN IF NOT EXISTS reason TEXT;"))
            conn.commit()
            print("✅ Successfully added 'reason' column to job_user_status table")
            
            # Verify the column was added
            result = conn.execute(text("""
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_name = 'job_user_status' AND column_name = 'reason';
            """))
            row = result.fetchone()
            if row:
                print(f"✅ Verified: Column 'reason' exists (Type: {row[1]}, Nullable: {row[2]})")
            else:
                print("⚠️  Warning: Column was not found after adding")
                
    except Exception as e:
        print(f"❌ Error adding column: {e}")
        raise

if __name__ == "__main__":
    add_reason_column()

