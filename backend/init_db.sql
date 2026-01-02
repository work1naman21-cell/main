-- Database initialization script
-- This script creates the database schema as specified
-- Note: The application will create tables automatically via SQLAlchemy,
-- but this script can be used for manual setup if needed

-- 1. User table
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,  -- Added for authentication
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Job Keywords table
CREATE TABLE IF NOT EXISTS job_keywords (
    keyword_id SERIAL PRIMARY KEY,
    keyword VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Jobs table
CREATE TABLE IF NOT EXISTS jobs (
    job_id SERIAL PRIMARY KEY,
    job_title VARCHAR(255) NOT NULL,
    job_description TEXT,
    job_url VARCHAR(255),
    scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

-- 4. User keywords table
CREATE TABLE IF NOT EXISTS user_keywords (
    user_id INT NOT NULL,
    keyword_id INT NOT NULL,
    deleted_at TIMESTAMP,
    PRIMARY KEY (user_id, keyword_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (keyword_id) REFERENCES job_keywords(keyword_id) ON DELETE CASCADE
);

-- 5. Job keyword mapping table
CREATE TABLE IF NOT EXISTS job_keyword_mapping (
    job_id INT NOT NULL,
    keyword_id INT NOT NULL,
    PRIMARY KEY (job_id, keyword_id),
    FOREIGN KEY (job_id) REFERENCES jobs(job_id) ON DELETE CASCADE,
    FOREIGN KEY (keyword_id) REFERENCES job_keywords(keyword_id) ON DELETE CASCADE
);

-- 6. Job User status table
CREATE TABLE IF NOT EXISTS job_user_status (
    job_id INT NOT NULL,
    user_id INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    reason TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (job_id, user_id),
    FOREIGN KEY (job_id) REFERENCES jobs(job_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_job_keywords_keyword ON job_keywords(keyword);
CREATE INDEX IF NOT EXISTS idx_user_keywords_user_id ON user_keywords(user_id);
CREATE INDEX IF NOT EXISTS idx_user_keywords_keyword_id ON user_keywords(keyword_id);
CREATE INDEX IF NOT EXISTS idx_job_keyword_mapping_job_id ON job_keyword_mapping(job_id);
CREATE INDEX IF NOT EXISTS idx_job_keyword_mapping_keyword_id ON job_keyword_mapping(keyword_id);
CREATE INDEX IF NOT EXISTS idx_job_user_status_user_id ON job_user_status(user_id);
CREATE INDEX IF NOT EXISTS idx_job_user_status_job_id ON job_user_status(job_id);

