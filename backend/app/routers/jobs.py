# from fastapi import APIRouter, Depends, HTTPException, status, Query
# from sqlalchemy.orm import Session
# from sqlalchemy import and_, or_, func, distinct, select
# from typing import List, Optional
# from math import ceil
# from app.database import get_db
# from app.models import User, Job, JobKeyword, UserKeyword, JobKeywordMapping, JobUserStatus
# from app.schemas import JobResponse, JobListResponse, JobStatusUpdate, JobStatusResponse, JobSearch, JobStatsResponse
# from app.auth import get_current_user

# router = APIRouter(prefix="/jobs", tags=["Jobs"])


# @router.get("/stats", response_model=JobStatsResponse)
# def get_job_stats(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Get job statistics for the current user (total, applied, pending)"""
#     # Get user's active keywords
#     user_keyword_ids_subquery = select(UserKeyword.keyword_id).where(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).subquery()
    
#     # Get all jobs that match user's keywords
#     jobs_query = db.query(Job).join(
#         JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
#     ).filter(
#         and_(
#             JobKeywordMapping.keyword_id.in_(select(user_keyword_ids_subquery.c.keyword_id)),
#             Job.deleted_at.is_(None)
#         )
#     ).distinct()
    
#     # Get total count
#     total = jobs_query.count()
    
#     # Get all job IDs for this user
#     all_jobs = jobs_query.all()
#     job_ids = [job.job_id for job in all_jobs]
    
#     # Get all job statuses for these jobs
#     job_statuses = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.user_id == current_user.user_id,
#             JobUserStatus.job_id.in_(job_ids)
#         )
#     ).all()
    
#     status_map = {status.job_id: status.status for status in job_statuses}
    
#     # Count applied and pending
#     applied = sum(1 for job_id in job_ids if status_map.get(job_id) == 'applied')
#     pending = total - applied  # All jobs that are not applied (including those without status)
    
#     return JobStatsResponse(
#         total=total,
#         applied=applied,
#         pending=pending
#     )


# @router.get("/my-jobs", response_model=JobListResponse)
# def get_my_jobs(
#     page: int = Query(default=1, ge=1),
#     page_size: int = Query(default=10, ge=1, le=100),
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     # Get user's active keywords
#     user_keyword_ids_subquery = select(UserKeyword.keyword_id).where(
#         and_(
#             UserKeyword.user_id == current_user.user_id,
#             UserKeyword.deleted_at.is_(None)
#         )
#     ).subquery()
    
#     # Get jobs that match user's keywords
#     jobs_query = db.query(Job).join(
#         JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
#     ).filter(
#         and_(
#             JobKeywordMapping.keyword_id.in_(select(user_keyword_ids_subquery.c.keyword_id)),
#             Job.deleted_at.is_(None)
#         )
#     ).distinct()
    
#     # Get total count
#     total = jobs_query.count()
    
#     # Apply pagination
#     offset = (page - 1) * page_size
#     jobs = jobs_query.offset(offset).limit(page_size).all()
    
#     # Get user's job statuses
#     job_ids = [job.job_id for job in jobs]
#     job_statuses = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.user_id == current_user.user_id,
#             JobUserStatus.job_id.in_(job_ids)
#         )
#     ).all()
#     print("-------------------------Job_ID-------------",job_ids)
#     status_map = {status.job_id: status.status for status in job_statuses}
#     reason_map = {status.job_id: status.reason for status in job_statuses}
    
#     # Get keywords for all jobs
#     keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
#         JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
#     ).filter(
#         JobKeywordMapping.job_id.in_(job_ids)
#     ).all()
    
#     # Build keyword map: {job_id: [keyword1, keyword2, ...]}
#     keywords_map = {}
#     for mapping, keyword in keyword_mappings:
#         if mapping.job_id not in keywords_map:
#             keywords_map[mapping.job_id] = []
#         keywords_map[mapping.job_id].append(keyword.keyword)
    
#     # Build response
#     job_responses = []
#     for job in jobs:
#         job_dict = {
#             "job_id": job.job_id,
#             "job_title": job.job_title,
#             "job_description": job.job_description,
#             "job_url": job.job_url,
#             "scraped_at": job.scraped_at,
#             "status": status_map.get(job.job_id),
#             "reason": reason_map.get(job.job_id),
#             "keywords": keywords_map.get(job.job_id, [])
#         }
#         job_responses.append(JobResponse(**job_dict))
    
#     total_pages = ceil(total / page_size) if total > 0 else 0
#     print("------------jobid-----",job.job_id)
#     return JobListResponse(
#         jobs=job_responses,
#         total=total,
#         page=page,
#         page_size=page_size,
#         total_pages=total_pages
#     )

# @router.get("/{job_id}", response_model=JobResponse)
# def get_job_by_id(
#     job_id: str,  # ✅ Must be str
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Get a single job by ID"""
#     # Get the job
#     job = db.query(Job).filter(
#         and_(
#             Job.job_id == job_id,
#             Job.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not job:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail=f"Job not found"
#         )
    
#     # Get user's job status
#     job_status = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.job_id == job_id,
#             JobUserStatus.user_id == current_user.user_id
#         )
#     ).first()
    
#     # Get keywords for this job
#     keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
#         JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
#     ).filter(
#         JobKeywordMapping.job_id == job_id
#     ).all()
    
#     keywords = [keyword.keyword for _, keyword in keyword_mappings]
    
#     # Build response
#     return JobResponse(
#         job_id=job.job_id,
#         job_title=job.job_title,
#         job_description=job.job_description,
#         job_url=job.job_url,
#         scraped_at=job.scraped_at,
#         status=job_status.status if job_status else None,
#         reason=job_status.reason if job_status else None,
#         keywords=keywords
#     )

# @router.get("/search", response_model=JobListResponse)
# def search_jobs(
#     keywords: Optional[str] = Query(None, description="Comma-separated keywords"),
#     page: int = Query(default=1, ge=1),
#     page_size: int = Query(default=10, ge=1, le=100),
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     # Parse keywords
#     keyword_list = []
#     if keywords:
#         keyword_list = [k.strip().lower() for k in keywords.split(",") if k.strip()]
    
#     if not keyword_list:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="At least one keyword is required for search"
#         )
    
#     # Get keyword IDs
#     keyword_objects = db.query(JobKeyword).filter(
#         JobKeyword.keyword.in_(keyword_list)
#     ).all()
    
#     if not keyword_objects:
#         return JobListResponse(
#             jobs=[],
#             total=0,
#             page=page,
#             page_size=page_size,
#             total_pages=0
#         )
    
#     keyword_ids = [kw.keyword_id for kw in keyword_objects]
    
#     # Get jobs that match any of the keywords
#     jobs_query = db.query(Job).join(
#         JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
#     ).filter(
#         and_(
#             JobKeywordMapping.keyword_id.in_(keyword_ids),
#             Job.deleted_at.is_(None)
#         )
#     ).distinct()
    
#     # Get total count
#     total = jobs_query.count()
    
#     # Apply pagination
#     offset = (page - 1) * page_size
#     jobs = jobs_query.offset(offset).limit(page_size).all()
    
#     # Get user's job statuses
#     job_ids = [job.job_id for job in jobs]
#     job_statuses = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.user_id == current_user.user_id,
#             JobUserStatus.job_id.in_(job_ids)
#         )
#     ).all()
    
#     status_map = {status.job_id: status.status for status in job_statuses}
#     reason_map = {status.job_id: status.reason for status in job_statuses}
    
#     # Get keywords for all jobs
#     job_ids = [job.job_id for job in jobs]
#     keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
#         JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
#     ).filter(
#         JobKeywordMapping.job_id.in_(job_ids)
#     ).all()
    
#     # Build keyword map: {job_id: [keyword1, keyword2, ...]}
#     keywords_map = {}
#     for mapping, keyword in keyword_mappings:
#         if mapping.job_id not in keywords_map:
#             keywords_map[mapping.job_id] = []
#         keywords_map[mapping.job_id].append(keyword.keyword)
    
#     # Build response
#     job_responses = []
#     for job in jobs:
#         job_dict = {
#             "job_id": job.job_id,
#             "job_title": job.job_title,
#             "job_description": job.job_description,
#             "job_url": job.job_url,
#             "scraped_at": job.scraped_at,
#             "status": status_map.get(job.job_id),
#             "reason": reason_map.get(job.job_id),
#             "keywords": keywords_map.get(job.job_id, [])
#         }
#         job_responses.append(JobResponse(**job_dict))
    
#     total_pages = ceil(total / page_size) if total > 0 else 0
    
#     return JobListResponse(
#         jobs=job_responses,
#         total=total,
#         page=page,
#         page_size=page_size,
#         total_pages=total_pages
#     )


# @router.put("/{job_id}/status", response_model=JobStatusResponse)
# def update_job_status(
#     job_id: str,
#     status_data: JobStatusUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     # Check if job exists
#     job = db.query(Job).filter(
#         and_(
#             Job.job_id == job_id,
#             Job.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not job:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Job not found"
#         )
    
#     # Check if status already exists
#     job_status = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.job_id == job_id,
#             JobUserStatus.user_id == current_user.user_id
#         )
#     ).first()
    
#     # Validate reason is provided for "not appropriate" status
#     if status_data.status == 'not appropriate' and not status_data.reason:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Reason is required when status is 'not appropriate'"
#         )
    
#     if job_status:
#         # Update existing status
#         job_status.status = status_data.status
#         # Set reason: required for "not appropriate", None for others
#         job_status.reason = status_data.reason if status_data.status == 'not appropriate' else None
#         from datetime import datetime
#         job_status.updated_at = datetime.utcnow()
#     else:
#         # Create new status
#         job_status = JobUserStatus(
#             job_id=job_id,
#             user_id=current_user.user_id,
#             status=status_data.status,
#             reason=status_data.reason if status_data.status == 'not appropriate' else None
#         )
#         db.add(job_status)
    
#     db.commit()
#     db.refresh(job_status)
    
#     return job_status

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, distinct, select
from typing import List, Optional
from math import ceil
from app.database import get_db
from app.models import User, Job, JobKeyword, UserKeyword, JobKeywordMapping, JobUserStatus, ApprovalRequest
from app.schemas import JobResponse, JobListResponse, JobStatusUpdate, JobStatusResponse, JobSearch, JobStatsResponse
from app.auth import get_current_user
from datetime import datetime

router = APIRouter(prefix="/jobs", tags=["Jobs"])


# ========================================
# ✅ STATIC ROUTES FIRST
# ========================================
@router.get("/stats", response_model=JobStatsResponse)
def get_job_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get job statistics for the current user (total, applied, pending, not appropriate)"""
    
    # Get user's active keywords
    user_keyword_ids_subquery = select(UserKeyword.keyword_id).where(
        and_(
            UserKeyword.user_id == current_user.user_id,
            UserKeyword.deleted_at.is_(None)
        )
    ).subquery()
    
    # Get all jobs that match user's keywords
    jobs_query = db.query(Job).join(
        JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
    ).filter(
        and_(
            JobKeywordMapping.keyword_id.in_(select(user_keyword_ids_subquery.c.keyword_id)),
            Job.deleted_at.is_(None)
        )
    ).distinct()
    
    # Get total count
    total = jobs_query.count()
    
    # Get all job IDs for this user
    all_jobs = jobs_query.all()
    job_ids = [job.job_id for job in all_jobs]
    
    # Get all job statuses for these jobs
    job_statuses = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.user_id == current_user.user_id,
            JobUserStatus.job_id.in_(job_ids)
        )
    ).all()
    
    status_map = {status.job_id: status.status for status in job_statuses}
    
    # ✅ Count each status separately (unique jobs only)
    # Count applied and not_appropriate explicitly
    applied = sum(1 for job_id in job_ids if status_map.get(job_id) == 'applied')
    not_appropriate = sum(1 for job_id in job_ids if status_map.get(job_id) == 'not appropriate')
    
    # ✅ Pending = jobs without any status (None) OR with status "not applied"
    # This matches the logic used in /manager/stats and /all-leads/stats for consistency
    pending = sum(
        1 for job_id in job_ids
        if status_map.get(job_id) in [None, 'not applied']
    )
    
    return JobStatsResponse(
        total=total,
        applied=applied,
        pending=pending,
        not_appropriate=not_appropriate  # ✅ Add this field
    )


@router.get("/my-jobs", response_model=JobListResponse)
def get_my_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get user's active keywords
    user_keyword_ids_subquery = select(UserKeyword.keyword_id).where(
        and_(
            UserKeyword.user_id == current_user.user_id,
            UserKeyword.deleted_at.is_(None)
        )
    ).subquery()
    
    # Get jobs that match user's keywords
    jobs_query = db.query(Job).join(
        JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
    ).filter(
        and_(
            JobKeywordMapping.keyword_id.in_(select(user_keyword_ids_subquery.c.keyword_id)),
            Job.deleted_at.is_(None)
        )
    ).distinct()
    
    # Get total count
    total = jobs_query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    jobs = jobs_query.offset(offset).limit(page_size).all()
    
    # Get user's job statuses
    job_ids = [job.job_id for job in jobs]
    job_statuses = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.user_id == current_user.user_id,
            JobUserStatus.job_id.in_(job_ids)
        )
    ).all()
    
    status_map = {status.job_id: status.status for status in job_statuses}
    reason_map = {status.job_id: status.reason for status in job_statuses}
    
    # Get keywords for all jobs
    keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
        JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
    ).filter(
        JobKeywordMapping.job_id.in_(job_ids)
    ).all()
    
    # Build keyword map: {job_id: [keyword1, keyword2, ...]}
    keywords_map = {}
    for mapping, keyword in keyword_mappings:
        if mapping.job_id not in keywords_map:
            keywords_map[mapping.job_id] = []
        keywords_map[mapping.job_id].append(keyword.keyword)
    
    # Build response
    job_responses = []
    for job in jobs:
        job_dict = {
            "job_id": job.job_id,
            "job_title": job.job_title,
            "job_description": job.job_description,
            "job_url": job.job_url,
            "scraped_at": job.scraped_at,
            "status": status_map.get(job.job_id),
            "reason": reason_map.get(job.job_id),
            "keywords": keywords_map.get(job.job_id, [])
        }
        job_responses.append(JobResponse(**job_dict))
    
    total_pages = ceil(total / page_size) if total > 0 else 0
    
    return JobListResponse(
        jobs=job_responses,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


# ✅ MOVED BEFORE /{job_id}
@router.get("/search", response_model=JobListResponse)
def search_jobs(
    keywords: Optional[str] = Query(None, description="Comma-separated keywords"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Parse keywords
    keyword_list = []
    if keywords:
        keyword_list = [k.strip().lower() for k in keywords.split(",") if k.strip()]
    
    if not keyword_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one keyword is required for search"
        )
    
    # Get keyword IDs
    keyword_objects = db.query(JobKeyword).filter(
        JobKeyword.keyword.in_(keyword_list)
    ).all()
    
    if not keyword_objects:
        return JobListResponse(
            jobs=[],
            total=0,
            page=page,
            page_size=page_size,
            total_pages=0
        )
    
    keyword_ids = [kw.keyword_id for kw in keyword_objects]
    
    # Get jobs that match any of the keywords
    jobs_query = db.query(Job).join(
        JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
    ).filter(
        and_(
            JobKeywordMapping.keyword_id.in_(keyword_ids),
            Job.deleted_at.is_(None)
        )
    ).distinct()
    
    # Get total count
    total = jobs_query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    jobs = jobs_query.offset(offset).limit(page_size).all()
    
    # Get user's job statuses
    job_ids = [job.job_id for job in jobs]
    job_statuses = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.user_id == current_user.user_id,
            JobUserStatus.job_id.in_(job_ids)
        )
    ).all()
    
    status_map = {status.job_id: status.status for status in job_statuses}
    reason_map = {status.job_id: status.reason for status in job_statuses}
    
    # Get keywords for all jobs
    keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
        JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
    ).filter(
        JobKeywordMapping.job_id.in_(job_ids)
    ).all()
    
    # Build keyword map: {job_id: [keyword1, keyword2, ...]}
    keywords_map = {}
    for mapping, keyword in keyword_mappings:
        if mapping.job_id not in keywords_map:
            keywords_map[mapping.job_id] = []
        keywords_map[mapping.job_id].append(keyword.keyword)
    
    # Build response
    job_responses = []
    for job in jobs:
        job_dict = {
            "job_id": job.job_id,
            "job_title": job.job_title,
            "job_description": job.job_description,
            "job_url": job.job_url,
            "scraped_at": job.scraped_at,
            "status": status_map.get(job.job_id),
            "reason": reason_map.get(job.job_id),
            "keywords": keywords_map.get(job.job_id, [])
        }
        job_responses.append(JobResponse(**job_dict))
    
    total_pages = ceil(total / page_size) if total > 0 else 0
    
    return JobListResponse(
        jobs=job_responses,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.get("/search-title", response_model=JobListResponse)
def search_by_title(
    query: str = Query(..., min_length=1, description="Search query for job title"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Search jobs by title - ONLY returns jobs that match the current user's keywords.
    This ensures users only see jobs they have access to.
    """
    # Step 1: Get user's active keywords (to limit search scope)
    user_keyword_ids_subquery = select(UserKeyword.keyword_id).where(
        and_(
            UserKeyword.user_id == current_user.user_id,
            UserKeyword.deleted_at.is_(None)
        )
    ).subquery()
    
    # Step 2: Search ONLY in jobs that match user's keywords
    search_pattern = f"%{query}%"
    
    jobs_query = db.query(Job).join(
        JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id
    ).filter(
        and_(
            # ✅ IMPORTANT: Only search jobs with user's keywords
            JobKeywordMapping.keyword_id.in_(select(user_keyword_ids_subquery.c.keyword_id)),
            Job.deleted_at.is_(None),
            # ✅ Search in job title (case-insensitive)
            Job.job_title.ilike(search_pattern)
        )
    ).distinct()
    
    # Get total count
    total = jobs_query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    jobs = jobs_query.offset(offset).limit(page_size).all()
    
    # Get user's job statuses
    job_ids = [job.job_id for job in jobs]
    job_statuses = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.user_id == current_user.user_id,
            JobUserStatus.job_id.in_(job_ids)
        )
    ).all()
    
    status_map = {status.job_id: status.status for status in job_statuses}
    reason_map = {status.job_id: status.reason for status in job_statuses}
    
    # Get keywords for all jobs
    keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
        JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
    ).filter(
        JobKeywordMapping.job_id.in_(job_ids)
    ).all()
    
    # Build keyword map
    keywords_map = {}
    for mapping, keyword in keyword_mappings:
        if mapping.job_id not in keywords_map:
            keywords_map[mapping.job_id] = []
        keywords_map[mapping.job_id].append(keyword.keyword)
    
    # Build response
    job_responses = []
    for job in jobs:
        job_dict = {
            "job_id": job.job_id,
            "job_title": job.job_title,
            "job_description": job.job_description,
            "job_url": job.job_url,
            "scraped_at": job.scraped_at,
            "status": status_map.get(job.job_id),
            "reason": reason_map.get(job.job_id),
            "keywords": keywords_map.get(job.job_id, [])
        }
        job_responses.append(JobResponse(**job_dict))
    
    total_pages = ceil(total / page_size) if total > 0 else 0
    
    return JobListResponse(
        jobs=job_responses,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

# ========================================
# ✅ DYNAMIC ROUTES LAST
# ========================================

@router.get("/{job_id}", response_model=JobResponse)
def get_job_by_id(
    job_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a single job by ID"""
    job = db.query(Job).filter(
        and_(
            Job.job_id == job_id,
            Job.deleted_at.is_(None)
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Job not found"
        )
    
    keyword_mappings = db.query(JobKeywordMapping, JobKeyword).join(
        JobKeyword, JobKeywordMapping.keyword_id == JobKeyword.keyword_id
    ).filter(
        JobKeywordMapping.job_id == job_id
    ).all()
    
    keywords = [keyword.keyword for _, keyword in keyword_mappings]
    
    # ✅ FIXED: Use priority-based aggregation for managers/admins, own status for reps
    if current_user.role in ['manager', 'admin']:
        # For managers/admins: Get all statuses for this job and apply priority logic
        all_statuses = db.query(JobUserStatus).filter(
            JobUserStatus.job_id == job_id
        ).all()
        
        # Apply priority: applied > not appropriate > not applied
        priority_status = None
        priority_reason = None
        
        for status in all_statuses:
            if status.status == "applied":
                priority_status = "applied"
                priority_reason = status.reason
                break  # Applied is highest priority
            elif status.status == "not appropriate" and priority_status != "applied":
                priority_status = "not appropriate"
                priority_reason = status.reason
            elif status.status == "not applied" and priority_status is None:
                priority_status = "not applied"
                priority_reason = status.reason
        
        # If no status found, default to None (unassigned)
        final_status = priority_status
        final_reason = priority_reason
    else:
        # For reps: Show their own status
        job_status = db.query(JobUserStatus).filter(
            and_(
                JobUserStatus.job_id == job_id,
                JobUserStatus.user_id == current_user.user_id
            )
        ).first()
        
        final_status = job_status.status if job_status else None
        final_reason = job_status.reason if job_status else None
    
    return JobResponse(
        job_id=job.job_id,
        job_title=job.job_title,
        job_description=job.job_description,
        job_url=job.job_url,
        scraped_at=job.scraped_at,
        status=final_status,
        reason=final_reason,
        keywords=keywords
    )


# @router.put("/{job_id}/status", response_model=JobStatusResponse)
# def update_job_status(
#     job_id: str,
#     status_data: JobStatusUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     job = db.query(Job).filter(
#         and_(
#             Job.job_id == job_id,
#             Job.deleted_at.is_(None)
#         )
#     ).first()
    
#     if not job:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Job not found"
#         )
    
#     job_status = db.query(JobUserStatus).filter(
#         and_(
#             JobUserStatus.job_id == job_id,
#             JobUserStatus.user_id == current_user.user_id
#         )
#     ).first()
    
#     if status_data.status == 'not appropriate' and not status_data.reason:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Reason is required when status is 'not appropriate'"
#         )
    
#     if job_status:
#         job_status.status = status_data.status
#         job_status.reason = status_data.reason if status_data.status == 'not appropriate' else None
#         from datetime import datetime
#         job_status.updated_at = datetime.utcnow()
#     else:
#         job_status = JobUserStatus(
#             job_id=job_id,
#             user_id=current_user.user_id,
#             status=status_data.status,
#             reason=status_data.reason if status_data.status == 'not appropriate' else None
#         )
#         db.add(job_status)
    
#     db.commit()
#     db.refresh(job_status)
    
#     return job_status

@router.put("/{job_id}/status", response_model=JobStatusResponse)
def update_job_status(
    job_id: str,
    status_data: JobStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update job status for the current user.
    
    - All users (reps, managers, admins) can directly set 'not appropriate' - it updates instantly
    - Reason is required for 'not appropriate' status
    - NOTE: Pending approval workflow is commented out for future scope
    """
    
    print(f"🔍 DEBUG: Updating job {job_id} for user {current_user.user_id} (role: {current_user.role})")
    print(f"🔍 DEBUG: New status: {status_data.status}, Reason: {status_data.reason}")
    
    # Check if job exists
    job = db.query(Job).filter(
        and_(
            Job.job_id == job_id,
            Job.deleted_at.is_(None)
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    # Check if status already exists for this user
    job_status = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.job_id == job_id,
            JobUserStatus.user_id == current_user.user_id
        )
    ).first()
    
    # Validate reason for "not appropriate"
    if status_data.status == "not appropriate" and not status_data.reason:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reason is required when status is 'not appropriate'"
        )
    
    # Determine actual status to set
    actual_status = status_data.status
    
    # ✅ COMMENTED OUT: Pending approval workflow - kept for future scope
    # # ✅ CRITICAL: Handle approval workflow for reps
    # if current_user.role == "rep" and status_data.status == "not appropriate":
    #     print(f"🔍 DEBUG: Rep marking as not appropriate - needs approval")
    #     
    #     # Set status to pending_approval instead
    #     actual_status = "pending_approval"
    #     
    #     # Check if user has a manager
    #     if not current_user.manager_id:
    #         raise HTTPException(
    #             status_code=status.HTTP_400_BAD_REQUEST,
    #             detail="Cannot request approval: No manager assigned to your account"
    #         )
    #     
    #     print(f"🔍 DEBUG: Manager ID: {current_user.manager_id}")
    #     
    #     # ✅ Check if approval request already exists
    #     existing_approval = db.query(ApprovalRequest).filter(
    #         and_(
    #             ApprovalRequest.job_id == job_id,
    #             ApprovalRequest.user_id == current_user.user_id,
    #             ApprovalRequest.status == "pending"
    #         )
    #     ).first()
    #     
    #     if existing_approval:
    #         print(f"🔍 DEBUG: Updating existing approval request {existing_approval.request_id}")
    #         # Update existing approval request
    #         existing_approval.reason = status_data.reason
    #         existing_approval.requested_at = datetime.utcnow()
    #     else:
    #         print(f"🔍 DEBUG: Creating NEW approval request")
    #         # ✅ CREATE NEW APPROVAL REQUEST
    #         approval_request = ApprovalRequest(
    #             job_id=job_id,
    #             user_id=current_user.user_id,
    #             manager_id=current_user.manager_id,
    #             reason=status_data.reason,
    #             status="pending",
    #             requested_at=datetime.utcnow()
    #         )
    #         db.add(approval_request)
    #         print(f"🔍 DEBUG: Approval request added to session")
    
    # ✅ NOW: "not appropriate" works instantly for all users (reps, managers, admins)
    print(f"🔍 DEBUG: Final status to set: {actual_status}")
    
    # Update or create job status
    if job_status:
        print(f"🔍 DEBUG: Updating existing job status")
        # Update existing status
        job_status.status = actual_status
        # Set reason for "not appropriate" status (works instantly now)
        job_status.reason = status_data.reason if status_data.status == "not appropriate" else None
        job_status.updated_at = datetime.utcnow()
    else:
        print(f"🔍 DEBUG: Creating new job status")
        # Create new status
        job_status = JobUserStatus(
            job_id=job_id,
            user_id=current_user.user_id,
            status=actual_status,
            # Set reason for "not appropriate" status (works instantly now)
            reason=status_data.reason if status_data.status == "not appropriate" else None,
            updated_at=datetime.utcnow()
        )
        db.add(job_status)
    
    print(f"🔍 DEBUG: Committing changes to database...")
    db.commit()
    
    print(f"🔍 DEBUG: Refreshing job_status...")
    db.refresh(job_status)
    
    print(f"🔍 DEBUG: ✅ Status update complete!")
    
    return job_status
