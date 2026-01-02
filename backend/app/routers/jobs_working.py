from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, distinct, select
from typing import List, Optional
from math import ceil
from app.database import get_db
from app.models import User, Job, JobKeyword, UserKeyword, JobKeywordMapping, JobUserStatus
from app.schemas import JobResponse, JobListResponse, JobStatusUpdate, JobStatusResponse, JobSearch, JobStatsResponse
from app.auth import get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("/stats", response_model=JobStatsResponse)
def get_job_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get job statistics for the current user (total, applied, pending)"""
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
    
    # Count applied and pending
    applied = sum(1 for job_id in job_ids if status_map.get(job_id) == 'applied')
    pending = total - applied  # All jobs that are not applied (including those without status)
    
    return JobStatsResponse(
        total=total,
        applied=applied,
        pending=pending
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
    job_ids = [job.job_id for job in jobs]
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


@router.put("/{job_id}/status", response_model=JobStatusResponse)
def update_job_status(
    job_id: int,
    status_data: JobStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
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
    
    # Check if status already exists
    job_status = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.job_id == job_id,
            JobUserStatus.user_id == current_user.user_id
        )
    ).first()
    
    # Validate reason is provided for "not appropriate" status
    if status_data.status == 'not appropriate' and not status_data.reason:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reason is required when status is 'not appropriate'"
        )
    
    if job_status:
        # Update existing status
        job_status.status = status_data.status
        # Set reason: required for "not appropriate", None for others
        job_status.reason = status_data.reason if status_data.status == 'not appropriate' else None
        from datetime import datetime
        job_status.updated_at = datetime.utcnow()
    else:
        # Create new status
        job_status = JobUserStatus(
            job_id=job_id,
            user_id=current_user.user_id,
            status=status_data.status,
            reason=status_data.reason if status_data.status == 'not appropriate' else None
        )
        db.add(job_status)
    
    db.commit()
    db.refresh(job_status)
    
    return job_status

