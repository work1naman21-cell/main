# app/routers/approvals.py

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from datetime import datetime
from typing import Optional

from app.database import get_db
from app.models import User, Job, ApprovalRequest, JobUserStatus
from app.schemas import (
    ApprovalRequestResponse,
    ApprovalRequestListResponse,
    ApprovalActionRequest
)
from app.auth_helpers import get_current_manager_or_admin

router = APIRouter(prefix="/approvals", tags=["Approvals"])


@router.get("/pending", response_model=ApprovalRequestListResponse)
def get_pending_approvals(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    rep_id: Optional[int] = Query(None, description="Filter by specific rep"),
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get pending approval requests for the current manager.
    Admins can see all pending approvals across all managers.
    """
    
    # Build base query
    query = (
        db.query(
            ApprovalRequest,
            Job.job_title,
            Job.job_url,
            User.username.label("requester_name"),
            User.email.label("requester_email")
        )
        .join(Job, ApprovalRequest.job_id == Job.job_id)
        .join(User, ApprovalRequest.user_id == User.user_id)
        .filter(ApprovalRequest.status == "pending")
    )
    
    # Filter by manager (unless admin)
    if manager.role != "admin":
        query = query.filter(ApprovalRequest.manager_id == manager.user_id)
    
    # Filter by specific rep if provided
    if rep_id:
        query = query.filter(ApprovalRequest.user_id == rep_id)
    
    # Get total count
    total = query.count()
    
    # Apply pagination and ordering
    offset = (page - 1) * page_size
    results = query.order_by(ApprovalRequest.requested_at.desc()).offset(offset).limit(page_size).all()
    
    # Format response
    approval_requests = []
    for approval, job_title, job_url, requester_name, requester_email in results:
        approval_requests.append(
            ApprovalRequestResponse(
                request_id=approval.request_id,
                job_id=approval.job_id,
                user_id=approval.user_id,
                manager_id=approval.manager_id,
                reason=approval.reason,
                status=approval.status,
                manager_feedback=approval.manager_feedback,
                requested_at=approval.requested_at,
                resolved_at=approval.resolved_at,
                job_title=job_title,
                job_url=job_url,
                requester_name=requester_name,
                requester_email=requester_email
            )
        )
    
    total_pages = (total + page_size - 1) // page_size
    
    return ApprovalRequestListResponse(
        requests=approval_requests,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.post("/{request_id}/approve")
def approve_request(
    request_id: int,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Approve a "not appropriate" request.
    Sets the job status to "not appropriate" for the rep.
    """
    
    print(f"🔍 DEBUG: Approving request {request_id}")
    
    # Get the approval request
    approval = db.query(ApprovalRequest).filter(
        ApprovalRequest.request_id == request_id
    ).first()
    
    if not approval:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Approval request not found"
        )
    
    print(f"🔍 DEBUG: Found approval - job_id: {approval.job_id}, user_id: {approval.user_id}")
    
    # Check authorization
    if manager.role != "admin" and approval.manager_id != manager.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only approve requests assigned to you"
        )
    
    # Check if already resolved
    if approval.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Request already {approval.status}"
        )
    
    # 1. Update approval request status
    approval.status = "approved"
    approval.resolved_at = datetime.utcnow()
    print(f"🔍 DEBUG: Approval request marked as approved")
    
    # 2. Update job status to "not appropriate" (with space, not underscore!)
    job_status = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.job_id == approval.job_id,
            JobUserStatus.user_id == approval.user_id
        )
    ).first()
    
    if job_status:
        print(f"🔍 DEBUG: Found existing job status - current: {job_status.status}")
        # Update existing status
        job_status.status = "not appropriate"  # ✅ FIXED: Use space, not underscore
        job_status.reason = approval.reason
        job_status.updated_at = datetime.utcnow()
        print(f"🔍 DEBUG: Updated job status to 'not appropriate'")
    else:
        print(f"🔍 DEBUG: Creating new job status")
        # Create new status entry
        job_status = JobUserStatus(
            job_id=approval.job_id,
            user_id=approval.user_id,
            status="not appropriate",  # ✅ FIXED: Use space, not underscore
            reason=approval.reason,
            updated_at=datetime.utcnow()
        )
        db.add(job_status)
    
    print(f"🔍 DEBUG: Committing changes...")
    db.commit()
    db.refresh(approval)
    
    print(f"🔍 DEBUG: ✅ Approval complete!")
    
    return {
        "message": "Approval request approved successfully",
        "request_id": request_id,
        "job_id": approval.job_id,
        "status": "approved"
    }

@router.post("/{request_id}/reject")
def reject_request(
    request_id: int,
    action_data: ApprovalActionRequest,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Reject a "not appropriate" request.
    Resets the job status back to "not applied" for the rep.
    Optionally provide feedback explaining why it was rejected.
    """
    
    print(f"🔍 DEBUG: Rejecting request {request_id}")
    
    # Get the approval request
    approval = db.query(ApprovalRequest).filter(
        ApprovalRequest.request_id == request_id
    ).first()
    
    if not approval:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Approval request not found"
        )
    
    print(f"🔍 DEBUG: Found approval - job_id: {approval.job_id}, user_id: {approval.user_id}")
    
    # Check authorization
    if manager.role != "admin" and approval.manager_id != manager.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only reject requests assigned to you"
        )
    
    # Check if already resolved
    if approval.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Request already {approval.status}"
        )
    
    # Update approval request status
    approval.status = "rejected"
    approval.resolved_at = datetime.utcnow()
    approval.manager_feedback = action_data.manager_feedback
    print(f"🔍 DEBUG: Approval request marked as rejected")
    
    # ✅ Update job status back to "not applied"
    job_status = db.query(JobUserStatus).filter(
        and_(
            JobUserStatus.job_id == approval.job_id,
            JobUserStatus.user_id == approval.user_id
        )
    ).first()
    
    if job_status:
        print(f"🔍 DEBUG: Found job status - current: {job_status.status}")
        # Reset to not applied
        job_status.status = "not applied"  # ✅ Reset back to not applied
        job_status.reason = None  # ✅ Clear the reason
        job_status.updated_at = datetime.utcnow()
        print(f"🔍 DEBUG: Reset job status to 'not applied'")
    
    print(f"🔍 DEBUG: Committing changes...")
    db.commit()
    db.refresh(approval)
    
    print(f"🔍 DEBUG: ✅ Rejection complete!")
    
    return {
        "message": "Approval request rejected successfully",
        "request_id": request_id,
        "job_id": approval.job_id,
        "status": "rejected",
        "feedback": action_data.manager_feedback
    }



@router.get("/history", response_model=ApprovalRequestListResponse)
def get_approval_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, description="Filter by 'approved' or 'rejected'"),
    rep_id: Optional[int] = Query(None, description="Filter by specific rep"),
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get approval history (approved and rejected requests).
    """
    
    # Build base query
    query = (
        db.query(
            ApprovalRequest,
            Job.job_title,
            Job.job_url,
            User.username.label("requester_name"),
            User.email.label("requester_email")
        )
        .join(Job, ApprovalRequest.job_id == Job.job_id)
        .join(User, ApprovalRequest.user_id == User.user_id)
        .filter(ApprovalRequest.status.in_(["approved", "rejected"]))
    )
    
    # Filter by manager (unless admin)
    if manager.role != "admin":
        query = query.filter(ApprovalRequest.manager_id == manager.user_id)
    
    # Filter by status if provided
    if status_filter:
        query = query.filter(ApprovalRequest.status == status_filter)
    
    # Filter by specific rep if provided
    if rep_id:
        query = query.filter(ApprovalRequest.user_id == rep_id)
    
    # Get total count
    total = query.count()
    
    # Apply pagination and ordering (most recent first)
    offset = (page - 1) * page_size
    results = query.order_by(ApprovalRequest.resolved_at.desc()).offset(offset).limit(page_size).all()
    
    # Format response
    approval_requests = []
    for approval, job_title, job_url, requester_name, requester_email in results:
        approval_requests.append(
            ApprovalRequestResponse(
                request_id=approval.request_id,
                job_id=approval.job_id,
                user_id=approval.user_id,
                manager_id=approval.manager_id,
                reason=approval.reason,
                status=approval.status,
                manager_feedback=approval.manager_feedback,
                requested_at=approval.requested_at,
                resolved_at=approval.resolved_at,
                job_title=job_title,
                job_url=job_url,
                requester_name=requester_name,
                requester_email=requester_email
            )
        )
    
    total_pages = (total + page_size - 1) // page_size
    
    return ApprovalRequestListResponse(
        requests=approval_requests,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )
