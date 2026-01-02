# from pydantic import BaseModel, EmailStr, Field, field_validator
# from typing import Optional, List
# from datetime import datetime
# from enum import Enum
# from pydantic import BaseModel, Field, field_validator
# from typing import Optional
# from datetime import datetime

# # User Schemas
# class UserCreate(BaseModel):
#     username: str = Field(..., min_length=1, max_length=255)
#     email: EmailStr
#     password: str = Field(..., min_length=6)


# class UserLogin(BaseModel):
#     email: EmailStr
#     password: str


# class UserResponse(BaseModel):
#     user_id: int
#     username: str
#     email: str
#     created_at: datetime

#     class Config:
#         from_attributes = True


# class Token(BaseModel):
#     access_token: str
#     token_type: str


# # Keyword Schemas
# class KeywordCreate(BaseModel):
#     keyword: str = Field(..., min_length=1, max_length=255)


# class KeywordResponse(BaseModel):
#     keyword_id: int
#     keyword: str
#     created_at: datetime

#     class Config:
#         from_attributes = True


# class UserKeywordResponse(BaseModel):
#     keyword_id: int
#     keyword: str

#     class Config:
#         from_attributes = True


# # Job Schemas
# class JobResponse(BaseModel):
#     job_id: str
#     job_title: str
#     job_description: Optional[str]
#     job_url: Optional[str]
#     scraped_at: datetime
#     status: Optional[str] = None  # User's status for this job
#     reason: Optional[str] = None  # Reason for "not appropriate" status
#     keywords: Optional[List[str]] = None  # List of keywords for this job

#     class Config:
#         from_attributes = True


# class JobListResponse(BaseModel):
#     jobs: List[JobResponse]
#     total: int
#     page: int
#     page_size: int
#     total_pages: int


# class JobStatsResponse(BaseModel):
#     total: int
#     applied: int
#     pending: int


# # Job Status Schemas
# class JobStatusUpdate(BaseModel):
#     status: str = Field(..., min_length=1)
#     reason: Optional[str] = Field(None, description="Reason for 'not appropriate' status")
    
#     @field_validator('status')
#     @classmethod
#     def validate_status(cls, v: str) -> str:
#         v_lower = v.lower().strip()
#         allowed_statuses = ['applied', 'not applied', 'not appropriate']
#         if v_lower not in allowed_statuses:
#             raise ValueError(f"Status must be one of: {', '.join(allowed_statuses)}")
#         return v_lower
    
#     @field_validator('reason')
#     @classmethod
#     def validate_reason(cls, v: Optional[str], info) -> Optional[str]:
#         # Get the status value from the model data
#         status = info.data.get('status', '').lower().strip() if hasattr(info, 'data') else ''
#         if status == 'not appropriate':
#             if not v or not v.strip():
#                 raise ValueError("Reason is required when status is 'not appropriate'")
#             if len(v.strip()) < 3:
#                 raise ValueError("Reason must be at least 3 characters long")
#         elif v:
#             # If reason is provided but status is not "not appropriate", set it to None
#             return None
#         return v.strip() if v else None

# # =========================
# # Job Status Enum
# # =========================
# class JobStatus(str, Enum):
#     applied = "applied"
#     not_applied = "not_applied"
#     not_appropriate = "not_appropriate"


# # =========================
# # Job Status Update Schema
# # =========================
# class JobStatusUpdate(BaseModel):
#     status: JobStatus = Field(..., description="Job status")
#     reason: Optional[str] = Field(
#         None,
#         description="Reason required when status is 'not_appropriate'"
#     )

#     @field_validator("reason")
#     @classmethod
#     def validate_reason(cls, v: Optional[str], info):
#         status = info.data.get("status")

#         if status == JobStatus.not_appropriate:
#             if not v or not v.strip():
#                 raise ValueError("Reason is required when status is 'not_appropriate'")
#             if len(v.strip()) < 3:
#                 raise ValueError("Reason must be at least 3 characters long")
#             return v.strip()

#         # If status is not "not_appropriate", ignore reason
#         return None


# # =========================
# # Job Status Response
# # =========================
# class JobStatusResponse(BaseModel):
#     job_id: str
#     user_id: int
#     status: JobStatus
#     reason: Optional[str] = None
#     updated_at: datetime

#     class Config:
#         from_attributes = True


# class JobStatusResponse(BaseModel):
#     job_id: str
#     user_id: int
#     status: str
#     reason: Optional[str] = None
#     updated_at: datetime

#     class Config:
#         from_attributes = True


# # Search Schemas
# class JobSearch(BaseModel):
#     keywords: Optional[List[str]] = None
#     page: int = Field(default=1, ge=1)
#     page_size: int = Field(default=10, ge=1, le=100)


# # Recipient Schemas
# class RecipientCreate(BaseModel):
#     email: EmailStr
#     name: Optional[str] = Field(None, max_length=255)
#     keyword_ids: Optional[List[int]] = Field(None, description="List of keyword IDs for job type notifications")


# class RecipientUpdate(BaseModel):
#     email: Optional[EmailStr] = None
#     name: Optional[str] = Field(None, max_length=255)
#     keyword_ids: Optional[List[int]] = Field(None, description="List of keyword IDs for job type notifications")


# class RecipientResponse(BaseModel):
#     recipient_id: int
#     email: str
#     name: Optional[str]
#     keyword_ids: Optional[List[int]] = None
#     created_at: datetime

#     class Config:
#         from_attributes = True


# # Notification Schemas
# class NotificationResponse(BaseModel):
#     notification_id: int
#     recipient_id: int
#     job_id: str
#     status: str
#     created_at: datetime
#     notified_at: Optional[datetime] = None
#     job_title: Optional[str] = None  # Will be populated from job relationship

#     class Config:
#         from_attributes = True


# class NotificationStatsResponse(BaseModel):
#     recipients_processed: int
#     emails_sent: int
#     emails_failed: int
#     notifications_marked: int

from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime


# =========================
# User Schemas
# =========================

class UserCreate(BaseModel):
    username: str = Field(..., min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    user_id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


# =========================
# Keyword Schemas
# =========================

class KeywordCreate(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=255)


class KeywordResponse(BaseModel):
    keyword_id: int
    keyword: str
    created_at: datetime

    class Config:
        from_attributes = True


class UserKeywordResponse(BaseModel):
    keyword_id: int
    keyword: str

    class Config:
        from_attributes = True


# =========================
# Job Schemas
# =========================

class JobResponse(BaseModel):
    job_id: str
    job_title: str
    job_description: Optional[str]
    job_url: Optional[str]
    scraped_at: datetime
    status: Optional[str] = None
    reason: Optional[str] = None
    keywords: Optional[List[str]] = None

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    jobs: List[JobResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class JobStatsResponse(BaseModel):
    total: int
    applied: int
    pending: int


# =========================
# Job Status Schemas
# =========================

class JobStatusUpdate(BaseModel):
    status: str = Field(..., description="Job status")
    reason: Optional[str] = Field(
        None, description="Reason required when status is 'not_appropriate'"
    )

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        # Normalize: lowercase + spaces → underscores
        v_clean = v.lower().strip().replace(" ", "_")
        allowed = {"applied", "not_applied", "not_appropriate"}

        if v_clean not in allowed:
            raise ValueError(
                "Status must be one of: applied, not_applied, not_appropriate"
            )
        return v_clean

    @field_validator("reason")
    @classmethod
    def validate_reason(cls, v: Optional[str], info) -> Optional[str]:
        status = info.data.get("status")

        if status == "not_appropriate":
            if not v or not v.strip():
                raise ValueError(
                    "Reason is required when status is 'not_appropriate'"
                )
            if len(v.strip()) < 3:
                raise ValueError("Reason must be at least 3 characters long")
            return v.strip()

        # Ignore reason for other statuses
        return None


class JobStatusResponse(BaseModel):
    job_id: str
    user_id: int
    status: str
    reason: Optional[str] = None
    updated_at: datetime

    class Config:
        from_attributes = True


# =========================
# Search Schemas
# =========================

class JobSearch(BaseModel):
    keywords: Optional[List[str]] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=10, ge=1, le=100)


# =========================
# Recipient Schemas
# =========================

class RecipientCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = Field(None, max_length=255)
    keyword_ids: Optional[List[int]] = Field(
        None, description="List of keyword IDs for job type notifications"
    )


class RecipientUpdate(BaseModel):
    email: Optional[EmailStr] = None
    name: Optional[str] = Field(None, max_length=255)
    keyword_ids: Optional[List[int]] = Field(
        None, description="List of keyword IDs for job type notifications"
    )


class RecipientResponse(BaseModel):
    recipient_id: int
    email: str
    name: Optional[str]
    keyword_ids: Optional[List[int]] = None
    created_at: datetime

    class Config:
        from_attributes = True


# =========================
# Notification Schemas
# =========================

class NotificationResponse(BaseModel):
    notification_id: int
    recipient_id: int
    job_id: str
    status: str
    created_at: datetime
    notified_at: Optional[datetime] = None
    job_title: Optional[str] = None

    class Config:
        from_attributes = True


class NotificationStatsResponse(BaseModel):
    recipients_processed: int
    emails_sent: int
    emails_failed: int
    notifications_marked: int
