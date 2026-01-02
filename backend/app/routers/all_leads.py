# app/routers/all_leads.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import Optional

from app.database import get_db
from app.models import Job, JobUserStatus, User, UserKeyword, JobKeywordMapping
from app.auth_helpers import get_current_manager_or_admin

router = APIRouter(prefix="/all-leads", tags=["All Leads"])


@router.get("")
def get_all_leads(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    rep_id: Optional[int] = Query(None),
    manager_id: Optional[int] = Query(None, description="Filter by manager (admin only)"),
    search: Optional[str] = Query(None),
    assigned_only: bool = Query(False),
    unassigned_only: bool = Query(False),
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get all leads visible to this manager/admin with filtering and pagination.
    - For managers: Shows jobs assigned to their team's reps
    - For admins: Shows jobs assigned to ALL reps (can filter by manager_id or rep_id)
    """
    
    # Get reps based on role and filters
    if manager.role == "admin":
        # Admin sees all reps, but can filter by manager_id or rep_id
        if manager_id:
            # Filter by specific manager's team
            reps = db.query(User).filter(
                User.role == "rep",
                User.manager_id == manager_id
            ).all()
        elif rep_id:
            # Filter by specific rep
            rep = db.query(User).filter(
                User.user_id == rep_id,
                User.role == "rep"
            ).first()
            reps = [rep] if rep else []
        else:
            # Admin sees all reps across all managers
            reps = db.query(User).filter(User.role == "rep").all()
    else:
        # Manager sees only their team's reps (manager_id filter ignored for non-admins)
        reps = (
            db.query(User)
            .filter(User.role == "rep", User.manager_id == manager.user_id)
            .all()
        )
    
    rep_ids = [r.user_id for r in reps]
    
    # ✅ CRITICAL: Filter by keywords first (same logic as stats endpoint)
    # Get all keywords for the team's reps
    team_keyword_ids = []
    if rep_ids:
        team_keyword_ids_query = (
            db.query(UserKeyword.keyword_id)
            .filter(
                UserKeyword.user_id.in_(rep_ids),
                UserKeyword.deleted_at.is_(None)
            )
            .distinct()
            .all()
        )
        team_keyword_ids = [k.keyword_id for k in team_keyword_ids_query]
    
    # ✅ If no keywords assigned to team, return empty results
    if not team_keyword_ids:
        return {
            "leads": [],
            "total": 0,
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
        }
    
    # Build base query - Start with Job and filter by keywords first
    # This ensures we only show jobs matching the team's keywords
    query = (
        db.query(
            Job.job_id,
            Job.job_title,
            Job.job_url,
            Job.job_description,
            Job.scraped_at,  # ✅ Use scraped_at (exists)
            # Job.created_at - REMOVED (doesn't exist)
            JobUserStatus.status,
            JobUserStatus.user_id.label("assigned_rep_id"),
            User.username.label("assigned_rep_name"),
            User.email.label("assigned_rep_email"),
        )
        .join(JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id)
        .filter(
            JobKeywordMapping.keyword_id.in_(team_keyword_ids),
            Job.deleted_at.is_(None)
        )
        .outerjoin(JobUserStatus, Job.job_id == JobUserStatus.job_id)
        .outerjoin(User, JobUserStatus.user_id == User.user_id)
        .distinct()  # Remove duplicates from keyword mapping
    )
    
    # Filter: only show leads assigned to manager's reps OR unassigned
    if rep_ids:
        query = query.filter(
            or_(
                JobUserStatus.user_id.in_(rep_ids),
                JobUserStatus.user_id.is_(None)
            )
        )
    else:
        query = query.filter(JobUserStatus.user_id.is_(None))
    
    # Apply assignment filters first
    if assigned_only:
        query = query.filter(JobUserStatus.user_id.isnot(None))
    
    if unassigned_only:
        # When unassigned_only is true, only show unassigned jobs (no status filter needed)
        query = query.filter(JobUserStatus.user_id.is_(None))
    else:
        # Apply status filter only when NOT filtering for unassigned_only
        if status:
            # Normalize status: convert underscores to spaces to match database format
            # Database stores: "applied", "not applied", "not appropriate" (with spaces)
            normalized_status = status.replace("_", " ")
            
            if normalized_status == "not applied":
                # Not Applied = jobs with status "not applied" or unassigned (NULL status)
                if not assigned_only:
                    # Include: not applied and unassigned (NULL status)
                    query = query.filter(
                        or_(
                            JobUserStatus.status == "not applied",
                            JobUserStatus.status.is_(None)
                        )
                    )
                else:
                    # Only assigned jobs with not applied status
                    query = query.filter(JobUserStatus.status == "not applied")
            # ✅ COMMENTED OUT: Pending approval filter - kept for future scope
            # elif normalized_status == "pending approval":
            #     # Pending Approval = only jobs with status "pending approval"
            #     query = query.filter(JobUserStatus.status == "pending approval")
            else:
                # For other statuses (applied, not appropriate), filter normally
                query = query.filter(JobUserStatus.status == normalized_status)
    
    if rep_id:
        query = query.filter(JobUserStatus.user_id == rep_id)
    
    if search:
        search_term = f"%{search}%"
        # ✅ FIXED: Search only in job_title, not description
        query = query.filter(Job.job_title.ilike(search_term))
    
    # Get total count - count distinct job_ids to avoid duplicates
    # (A job might appear multiple times if assigned to multiple reps)
    total_count = query.with_entities(Job.job_id).distinct().count()
    
    # Pagination - Order by scraped_at instead of created_at
    offset = (page - 1) * page_size
    results = query.order_by(Job.scraped_at.desc()).offset(offset).limit(page_size).all()
    
    # Remove duplicates based on job_id (in case a job appears multiple times)
    seen_job_ids = set()
    unique_results = []
    for row in results:
        if row.job_id not in seen_job_ids:
            seen_job_ids.add(row.job_id)
            unique_results.append(row)
    results = unique_results
    
    # Format results
    leads = []
    for row in results:
        description_preview = (
            row.job_description[:100] + "..." 
            if row.job_description and len(row.job_description) > 100 
            else row.job_description
        )
        
        leads.append({
            "job_id": row.job_id,
            "job_title": row.job_title,
            "job_url": row.job_url,
            "description_preview": description_preview,
            "scraped_at": row.scraped_at.isoformat() if row.scraped_at else None,
            # "created_at" - REMOVED
            "status": row.status or "not_applied",
            "assigned_rep": {
                "rep_id": row.assigned_rep_id,
                "rep_name": row.assigned_rep_name,
                "rep_email": row.assigned_rep_email,
            } if row.assigned_rep_id else None
        })
    
    return {
        "leads": leads,
        "total": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": (total_count + page_size - 1) // page_size,
    }


@router.get("/stats")
def get_all_leads_stats(
    manager_id: Optional[int] = Query(None, description="Filter by manager (admin only)"),
    rep_id: Optional[int] = Query(None, description="Filter by rep (admin only)"),
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """Get aggregate statistics for all leads
    - For managers: Stats for their team's reps
    - For admins: Stats for ALL reps (can filter by manager_id or rep_id)
    """
    
    # Get reps based on role and filters
    if manager.role == "admin":
        # Admin sees all reps, but can filter by manager_id or rep_id
        if manager_id:
            # Filter by specific manager's team
            reps = db.query(User).filter(
                User.role == "rep",
                User.manager_id == manager_id
            ).all()
        elif rep_id:
            # Filter by specific rep
            rep = db.query(User).filter(
                User.user_id == rep_id,
                User.role == "rep"
            ).first()
            reps = [rep] if rep else []
        else:
            # Admin sees all reps across all managers
            reps = db.query(User).filter(User.role == "rep").all()
    else:
        # Manager sees only their team's reps (filters ignored for non-admins)
        reps = (
            db.query(User)
            .filter(User.role == "rep", User.manager_id == manager.user_id)
            .all()
        )
    
    rep_ids = [r.user_id for r in reps]
    
    if not rep_ids:
        # No reps, return zeros
        return {
            "total": 0,
            "applied": 0,
            "pending": 0,
            "not_appropriate": 0,
            "unassigned": 0,
        }
    
    # Use the same logic as /manager/stats: filter by keywords first, then count unique jobs
    # This ensures stats match the dashboard which uses keyword-based filtering
    
    # Get all keywords for the team
    team_keyword_ids = (
        db.query(UserKeyword.keyword_id)
        .filter(
            UserKeyword.user_id.in_(rep_ids),
            UserKeyword.deleted_at.is_(None)
        )
        .distinct()
        .all()
    )
    team_keyword_ids = [k.keyword_id for k in team_keyword_ids]
    
    if not team_keyword_ids:
        return {
            "total": 0,
            "applied": 0,
            "pending": 0,
            "not_appropriate": 0,
            "unassigned": 0,
        }
    
    # Get all unique jobs matching team's keywords (same as /manager/stats)
    jobs = (
        db.query(Job)
        .join(JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id)
        .filter(
            JobKeywordMapping.keyword_id.in_(team_keyword_ids),
            Job.deleted_at.is_(None)
        )
        .distinct()
        .all()
    )
    
    job_ids = [j.job_id for j in jobs]
    total = len(job_ids)
    
    if not job_ids:
        return {
            "total": 0,
            "applied": 0,
            "pending": 0,
            "not_appropriate": 0,
            "unassigned": 0,
        }
    
    # Get all statuses from team members for these jobs
    all_statuses = (
        db.query(JobUserStatus)
        .filter(
            JobUserStatus.user_id.in_(rep_ids),
            JobUserStatus.job_id.in_(job_ids)
        )
        .all()
    )
    
    # Aggregate: one job can have multiple statuses from different reps
    # Use priority: applied > not appropriate > not applied
    # NOTE: pending_approval logic commented out for future scope
    job_status_priority = {}
    
    for s in all_statuses:
        job_id = s.job_id
        status = s.status
        
        if job_id not in job_status_priority:
            job_status_priority[job_id] = status
        else:
            current = job_status_priority[job_id]
            # Update if new status has higher priority
            if status == "applied":
                job_status_priority[job_id] = "applied"
            elif status == "not appropriate" and current != "applied":
                job_status_priority[job_id] = "not appropriate"
            # ✅ COMMENTED OUT: pending_approval priority - kept for future scope
            # elif status == "pending_approval" and current not in ["applied", "not appropriate"]:
            #     job_status_priority[job_id] = "pending_approval"
    
    # Count by final status (unique jobs only)
    applied = sum(1 for status in job_status_priority.values() if status == "applied")
    not_appropriate = sum(1 for status in job_status_priority.values() if status == "not appropriate")
    
    # Identify jobs with status entries vs unassigned jobs
    jobs_with_status = set(job_status_priority.keys())
    unassigned = sum(1 for job_id in job_ids if job_id not in jobs_with_status)
    
    # ✅ FIXED: Pending = jobs without any status (unassigned) OR with status "not applied"
    # This matches the logic in /manager/stats and /jobs/stats for consistency
    # NOTE: pending_approval removed from pending count
    pending = sum(
        1 for job_id in job_ids
        if job_status_priority.get(job_id) in [None, "not applied"]
    )
    
    return {
        "total": total,
        "applied": applied,
        "pending": pending,
        "not_appropriate": not_appropriate,
        "unassigned": unassigned  # Keep for reference, but pending now includes unassigned
    }
