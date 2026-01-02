-- SQL script to add 'reason' column to job_user_status table
-- Run this command manually in your PostgreSQL database

-- ALTER TABLE job_user_status ADD COLUMN IF NOT EXISTS reason TEXT;

-- Verify the column was added
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'job_user_status' AND column_name = 'reason';

