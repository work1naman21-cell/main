from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime


# User Schemas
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
    role: str                     # NEW
    manager_id: Optional[int] = None  # NEW
    created_at: datetime

    class Config:
        from_attributes = True

# in app/schemas.py
class OAuthToken(BaseModel):
    access_token: str
    token_type: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse            # NEW


# Keyword Schemas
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


# Job Schemas
class JobResponse(BaseModel):
    job_id: str
    job_title: str
    job_description: Optional[str]
    job_url: Optional[str]
    scraped_at: datetime
    status: Optional[str] = None  # User's status for this job
    reason: Optional[str] = None  # Reason for "not appropriate" status
    keywords: Optional[List[str]] = None  # List of keywords for this job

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


# Job Status Schemas
class JobStatusUpdate(BaseModel):
    status: str = Field(..., min_length=1)
    reason: Optional[str] = Field(None, description="Reason for 'not appropriate' status")
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v: str) -> str:
        v_lower = v.lower().strip()
        allowed_statuses = ['applied', 'not applied', 'not appropriate']
        if v_lower not in allowed_statuses:
            raise ValueError(f"Status must be one of: {', '.join(allowed_statuses)}")
        return v_lower
    
    @field_validator('reason')
    @classmethod
    def validate_reason(cls, v: Optional[str], info) -> Optional[str]:
        # Get the status value from the model data
        status = info.data.get('status', '').lower().strip() if hasattr(info, 'data') else ''
        if status == 'not appropriate':
            if not v or not v.strip():
                raise ValueError("Reason is required when status is 'not appropriate'")
            if len(v.strip()) < 3:
                raise ValueError("Reason must be at least 3 characters long")
        elif v:
            # If reason is provided but status is not "not appropriate", set it to None
            return None
        return v.strip() if v else None


class JobStatusResponse(BaseModel):
    job_id: str
    user_id: int
    status: str
    reason: Optional[str] = None
    updated_at: datetime

    class Config:
        from_attributes = True


# Search Schemas
class JobSearch(BaseModel):
    keywords: Optional[List[str]] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=10, ge=1, le=100)


# Recipient Schemas
class RecipientCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = Field(None, max_length=255)
    keyword_ids: Optional[List[int]] = Field(None, description="List of keyword IDs for job type notifications")


class RecipientUpdate(BaseModel):
    email: Optional[EmailStr] = None
    name: Optional[str] = Field(None, max_length=255)
    keyword_ids: Optional[List[int]] = Field(None, description="List of keyword IDs for job type notifications")


class RecipientResponse(BaseModel):
    recipient_id: int
    email: str
    name: Optional[str]
    keyword_ids: Optional[List[int]] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Notification Schemas
class NotificationResponse(BaseModel):
    notification_id: int
    recipient_id: int
    job_id: str
    status: str
    created_at: datetime
    notified_at: Optional[datetime] = None
    job_title: Optional[str] = None  # Will be populated from job relationship

    class Config:
        from_attributes = True


class NotificationStatsResponse(BaseModel):
    recipients_processed: int
    emails_sent: int
    emails_failed: int
    notifications_marked: int


class AssignKeywordsRequest(BaseModel):
    rep_id: int
    keyword_ids: List[int]



# In app/schemas.py

# ============================================
# Extend existing schemas for All Leads
# ============================================

class AssignedRepInfo(BaseModel):
    """Rep assignment info - NEW, needed for All Leads"""
    rep_id: int
    rep_name: str
    rep_email: str


class AllLeadResponse(JobResponse):
    """Extends JobResponse with rep assignment info"""
    assigned_rep: Optional[AssignedRepInfo] = None
    description_preview: Optional[str] = None  # Override full description
    
    # Remove fields we don't need for All Leads view
    job_description: Optional[str] = None  # Hidden in favor of description_preview
    keywords: Optional[List[str]] = None  # Not needed
    reason: Optional[str] = None  # Not needed in list view


class AllLeadsListResponse(BaseModel):
    """Reuse pagination pattern from JobListResponse"""
    leads: List[AllLeadResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# For stats, you could extend JobStatsResponse
class AllLeadsStatsResponse(JobStatsResponse):
    """Extends JobStatsResponse with additional fields"""
    not_appropriate: int  # NEW
    unassigned: int  # NEW



# ============================================
# Approval Request Schemas
# ============================================

class ApprovalRequestCreate(BaseModel):
    """Schema for creating an approval request (internal use)"""
    job_id: str
    user_id: int
    manager_id: int
    reason: str


class ApprovalRequestResponse(BaseModel):
    """Response schema for a single approval request"""
    request_id: int
    job_id: str
    user_id: int
    manager_id: int
    reason: str
    status: str  # "pending", "approved", "rejected"
    manager_feedback: Optional[str] = None
    requested_at: datetime
    resolved_at: Optional[datetime] = None
    
    # Include job and user details
    job_title: Optional[str] = None
    job_url: Optional[str] = None
    requester_name: Optional[str] = None
    requester_email: Optional[str] = None
    
    class Config:
        from_attributes = True


class ApprovalRequestListResponse(BaseModel):
    """Paginated list of approval requests"""
    requests: list[ApprovalRequestResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ApprovalActionRequest(BaseModel):
    """Schema for approving/rejecting a request"""
    manager_feedback: Optional[str] = Field(None, description="Optional feedback when rejecting")