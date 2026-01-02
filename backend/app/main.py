from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
# from fastapi.security import OAuth2PasswordBearer 
from app.routers import auth, keywords, jobs, recipients, notifications,manager,profile,all_leads, approvals, admin
from app.database import engine, Base
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Job Bank API",
    description="A job bank API with user authentication, keyword management, and job search capabilities",
    version="1.0.0"
)
# ========================================
# ← ADD THIS SECTION: OAuth2 Configuration
# ========================================
# # This tells Swagger UI where to send auth requests
# oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")
# # ====
# Middleware to log requests
@app.middleware("http")
async def log_requests(request: Request, call_next):
    # Log request details
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization") or "None"
    auth_preview = auth_header[:50] + "..." if auth_header != "None" and len(auth_header) > 50 else auth_header
    logger.info(f"[REQUEST] {request.method} {request.url.path}")
    logger.info(f"   Headers - Authorization: {auth_preview}")
    logger.info(f"   All headers: {dict(request.headers)}")
    
    response = await call_next(request)
    logger.info(f"[RESPONSE] {request.method} {request.url.path} | Status: {response.status_code}")
    return response

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include routers
app.include_router(auth.router)
app.include_router(keywords.router)
app.include_router(jobs.router)
app.include_router(recipients.router)
app.include_router(notifications.router)
app.include_router(manager.router)
app.include_router(profile.router) 
app.include_router(all_leads.router)
app.include_router(approvals.router)
app.include_router(admin.router) 


@app.get("/")
def root():
    return {
        "message": "Welcome to Job Bank API",
        "docs": "/docs",
        "version": "1.0.0"
    }

