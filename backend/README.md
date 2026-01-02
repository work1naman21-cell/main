# Job Bank API

A FastAPI-based job bank application with user authentication, keyword management, and job search capabilities.

## Features

- User authentication (signup/login) with JWT tokens
- Keyword CRUD operations for users
- Fetch jobs based on user's keywords with pagination
- Search jobs by keywords with pagination
- Update job application status (applied/not applied)

## Tech Stack

- **FastAPI** - Modern, fast web framework for building APIs
- **Uvicorn** - ASGI server
- **PostgreSQL** - Database
- **SQLAlchemy** - ORM
- **Pydantic** - Data validation
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create a `.env` file in the root directory (use `.env.example` as a template):
```env
DATABASE_URL=postgresql://username:password@localhost:5432/job_bank
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

3. Create the PostgreSQL database:
```sql
CREATE DATABASE job_bank;
```

4. Run the application:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, you can access:
- Interactive API docs: `http://localhost:8000/docs`
- Alternative docs: `http://localhost:8000/redoc`

## API Endpoints

### Authentication
- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login and get access token

### Keywords (Authenticated)
- `POST /keywords` - Create/add a keyword to user's list
- `GET /keywords` - Get all user's keywords
- `PUT /keywords/{keyword_id}` - Update/edit a keyword (removes old, adds new)
- `DELETE /keywords/{keyword_id}` - Remove a keyword from user's list

### Jobs (Authenticated)
- `GET /jobs/my-jobs` - Get jobs matching user's keywords (with pagination)
- `GET /jobs/search?keywords=keyword1,keyword2` - Search jobs by keywords (with pagination)
- `PUT /jobs/{job_id}/status` - Update job application status

## Database Schema

The application uses the following tables:
- `users` - User accounts
- `job_keywords` - Available job keywords
- `jobs` - Job listings
- `user_keywords` - User's selected keywords (with soft deletion)
- `job_keyword_mapping` - Mapping between jobs and keywords
- `job_user_status` - User's application status for jobs

## Notes

- All authenticated endpoints require a Bearer token in the Authorization header
- Keywords are case-insensitive and stored in lowercase
- User keywords use soft deletion (deleted_at timestamp)
- Job status can be "applied" or "not applied" (can be extended later)

