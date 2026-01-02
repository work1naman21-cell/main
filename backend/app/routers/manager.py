# # # app/routers/manager.py
# # from typing import List, Optional
# # from pydantic import BaseModel
# # from fastapi import APIRouter, Depends, HTTPException, status
# # from sqlalchemy.orm import Session
# # from app.database import get_db
# # from app.models import User, JobUserStatus,Job
# # from app.auth import get_current_user


# # router = APIRouter(prefix="/manager", tags=["Manager"])


# # def get_current_manager_or_admin(
# #     current_user: User = Depends(get_current_user),
# # ) -> User:
# #     if current_user.role not in ("manager", "admin"):
# #         raise HTTPException(
# #             status_code=status.HTTP_403_FORBIDDEN,
# #             detail="Not enough permissions",
# #         )
# #     return current_user


# # # Replace the plain class with:
# # class TeamMemberStats(BaseModel):
# #     rep_id: int
# #     rep_email: str
# #     rep_name: str
# #     total: int
# #     applied: int
# #     pending: int

# # @router.get("/team-stats", response_model=List[TeamMemberStats])
# # def get_team_stats(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Return per-rep job stats for all representatives under this manager.
# #     A rep is any user with role='rep' and manager_id == manager.user_id.
# #     Stats are based on job_user_status entries.
# #     """

# #     # 1) Find reps for this manager
# #     reps = (
# #         db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     )

# #     if not reps:
# #         return []

# #     rep_ids = [r.user_id for r in reps]

# #     # 2) Load all statuses for these reps
# #     statuses = (
# #         db.query(JobUserStatus)
# #         .filter(JobUserStatus.user_id.in_(rep_ids))
# #         .all()
# #     )

# #     # Build stats per rep
# #     stats_by_rep: dict[int, dict] = {rep.user_id: {
# #         "rep_id": rep.user_id,
# #         "rep_email": rep.email,
# #         "rep_name": rep.username,
# #         "total": 0,
# #         "applied": 0,
# #         "pending": 0,
# #     } for rep in reps}

# #     for s in statuses:
# #         rep_stats = stats_by_rep.get(s.user_id)
# #         if not rep_stats:
# #             continue
# #         rep_stats["total"] += 1
# #         if s.status == "applied":
# #             rep_stats["applied"] += 1

# #     # pending = total - applied (includes not applied + not appropriate + no explicit split)
# #     for rep_id, rep_stats in stats_by_rep.items():
# #         rep_stats["pending"] = rep_stats["total"] - rep_stats["applied"]

# #     return list(stats_by_rep.values())


# # # Add this to app/routers/manager.py (after team-stats)

# # class PendingLeadResponse(BaseModel):
# #     job_id: str
# #     job_title: str
# #     current_status: str
# #     assignee_name: Optional[str] = None
# #     assignee_email: Optional[str] = None


# # @router.get("/pending-leads", response_model=List[PendingLeadResponse])
# # def get_pending_leads(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Return jobs pending action for this manager's reps.
# #     Pending = status in ['not_applied', 'not_appropriate'] or no JobUserStatus row.
# #     """
    
# #     # 1) Get this manager's reps
# #     rep_ids = [
# #         r.user_id 
# #         for r in db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     ]
    
# #     if not rep_ids:
# #         return []
    
# #     # 2) Get ALL jobs assigned to these reps (via JobUserStatus)
# #     assigned_jobs = db.query(
# #         JobUserStatus.job_id,
# #         JobUserStatus.status,
# #         User.username.label('assignee_name'),
# #         User.email.label('assignee_email')
# #     ).join(User, JobUserStatus.user_id == User.user_id).filter(
# #         JobUserStatus.user_id.in_(rep_ids)
# #     ).all()
    
# #     # 3) Filter to pending statuses only
# #     pending_assigned = []
# #     for job_id, status, assignee_name, assignee_email in assigned_jobs:
# #         if status in ("not_applied", "not_appropriate"):
# #             pending_assigned.append({
# #                 "job_id": job_id,
# #                 "job_title": f"Job #{job_id}",  # TODO: join with jobs table
# #                 "current_status": status.upper().replace("_", " "),
# #                 "assignee_name": assignee_name,
# #                 "assignee_email": assignee_email,
# #             })
    
# #     # 4) Get jobs with NO status row for these reps (truly unassigned/pending)
# #     # This requires a LEFT JOIN or subquery - simplified for now
# #     # TODO: Add when you have jobs table fully wired
    
# #     return pending_assigned


# # class AssignLeadRequest(BaseModel):
# #     job_id: str
# #     rep_id: int



# # @router.post("/assign-lead", status_code=status.HTTP_200_OK)
# # def assign_lead(
# #     payload: AssignLeadRequest,
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Assign a job to a rep under this manager.
# #     - Ensures the rep belongs to the manager.
# #     - Upserts JobUserStatus for (job_id, rep_id) with status 'not_applied'.
# #     """

# #     # 1) Ensure job exists (optional but nicer)
# #     job = db.query(Job).filter(Job.job_id == payload.job_id).first()
# #     if not job:
# #         raise HTTPException(
# #             status_code=status.HTTP_404_NOT_FOUND,
# #             detail="Job not found",
# #         )

# #     # 2) Ensure rep exists and is under this manager
# #     rep = (
# #         db.query(User)
# #         .filter(
# #             User.user_id == payload.rep_id,
# #             User.role == "rep",
# #             User.manager_id == manager.user_id,
# #         )
# #         .first()
# #     )
# #     if not rep:
# #         raise HTTPException(
# #             status_code=status.HTTP_400_BAD_REQUEST,
# #             detail="Representative not found under this manager",
# #         )

# #     # 3) Upsert JobUserStatus
# #     jus = (
# #         db.query(JobUserStatus)
# #         .filter(
# #             JobUserStatus.job_id == payload.job_id,
# #             JobUserStatus.user_id == payload.rep_id,
# #         )
# #         .first()
# #     )

# #     if jus:
# #         jus.status = "not_applied"
# #         jus.reason = None
# #     else:
# #         jus = JobUserStatus(
# #             job_id=payload.job_id,
# #             user_id=payload.rep_id,
# #             status="not_applied",
# #             reason=None,
# #         )
# #         db.add(jus)

# #     db.commit()
# #     db.refresh(jus)

# #     return {"message": "Lead assigned", "job_id": jus.job_id, "rep_id": jus.user_id}

# # app/routers/manager.py

# # code 2 working good

# # from typing import List, Optional

# # from fastapi import APIRouter, Depends, HTTPException, status
# # from pydantic import BaseModel
# # from sqlalchemy.orm import Session

# # from app.database import get_db
# # from app.models import (
# #     User,
# #     Job,
# #     JobUserStatus,
# #     JobKeyword,
# #     UserKeyword,
# # )
# # from app.auth import get_current_user

# # router = APIRouter(prefix="/manager", tags=["Manager"])


# # # ---------- Auth helper ----------

# # def get_current_manager_or_admin(
# #     current_user: User = Depends(get_current_user),
# # ) -> User:
# #     if current_user.role not in ("manager", "admin"):
# #         raise HTTPException(
# #             status_code=status.HTTP_403_FORBIDDEN,
# #             detail="Not enough permissions",
# #         )
# #     return current_user


# # # ---------- Schemas ----------

# # class TeamMemberStats(BaseModel):
# #     rep_id: int
# #     rep_email: str
# #     rep_name: str
# #     total: int
# #     applied: int
# #     pending: int


# # class PendingLeadResponse(BaseModel):
# #     job_id: str
# #     job_title: str
# #     current_status: str
# #     assignee_name: Optional[str] = None
# #     assignee_email: Optional[str] = None


# # class AssignLeadRequest(BaseModel):
# #     job_id: str
# #     rep_id: int


# # class RepKeyword(BaseModel):
# #     rep_id: int
# #     rep_email: str
# #     rep_name: str
# #     keyword_id: int
# #     keyword: str


# # class AssignKeywordsRequest(BaseModel):
# #     rep_id: int
# #     keyword_ids: List[int]


# # # ---------- Team stats ----------

# # @router.get("/team-stats", response_model=List[TeamMemberStats])
# # def get_team_stats(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Per‑rep job stats for all reps under this manager.
# #     A rep is any user with role='rep' and manager_id == manager.user_id.
# #     """

# #     reps = (
# #         db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     )
# #     if not reps:
# #         return []

# #     rep_ids = [r.user_id for r in reps]

# #     statuses = (
# #         db.query(JobUserStatus)
# #         .filter(JobUserStatus.user_id.in_(rep_ids))
# #         .all()
# #     )

# #     stats_by_rep = {
# #         rep.user_id: {
# #             "rep_id": rep.user_id,
# #             "rep_email": rep.email,
# #             "rep_name": rep.username,
# #             "total": 0,
# #             "applied": 0,
# #             "pending": 0,
# #         }
# #         for rep in reps
# #     }

# #     for s in statuses:
# #         rep_stats = stats_by_rep.get(s.user_id)
# #         if not rep_stats:
# #             continue
# #         rep_stats["total"] += 1
# #         if s.status == "applied":
# #             rep_stats["applied"] += 1

# #     for rep_stats in stats_by_rep.values():
# #         rep_stats["pending"] = rep_stats["total"] - rep_stats["applied"]

# #     return list(stats_by_rep.values())


# # # ---------- Pending leads ----------

# # @router.get("/pending-leads", response_model=List[PendingLeadResponse])
# # def get_pending_leads(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Jobs pending action for this manager's reps.
# #     Pending = status in ['not_applied', 'not_appropriate'].
# #     """

# #     reps = (
# #         db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     )
# #     rep_ids = [r.user_id for r in reps]
# #     if not rep_ids:
# #         return []

# #     rows = (
# #         db.query(
# #             JobUserStatus.job_id,
# #             JobUserStatus.status,
# #             User.username.label("assignee_name"),
# #             User.email.label("assignee_email"),
# #             Job.job_title,
# #         )
# #         .join(User, JobUserStatus.user_id == User.user_id)
# #         .join(Job, JobUserStatus.job_id == Job.job_id)
# #         .filter(JobUserStatus.user_id.in_(rep_ids))
# #         .all()
# #     )

# #     pending_statuses = {"not_applied", "not_appropriate"}
# #     result: List[PendingLeadResponse] = []

# #     for job_id, status, assignee_name, assignee_email, job_title in rows:
# #         if status in pending_statuses:
# #             result.append(
# #                 PendingLeadResponse(
# #                     job_id=job_id,
# #                     job_title=job_title or f"Job #{job_id}",
# #                     current_status=status.upper().replace("_", " "),
# #                     assignee_name=assignee_name,
# #                     assignee_email=assignee_email,
# #                 )
# #             )

# #     return result


# # # ---------- Assign lead ----------

# # @router.post("/assign-lead", status_code=status.HTTP_200_OK)
# # def assign_lead(
# #     payload: AssignLeadRequest,
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Assign a job to a rep under this manager.
# #     Upserts JobUserStatus with status 'not_applied'.
# #     """

# #     job = db.query(Job).filter(Job.job_id == payload.job_id).first()
# #     if not job:
# #         raise HTTPException(
# #             status_code=status.HTTP_404_NOT_FOUND,
# #             detail="Job not found",
# #         )

# #     rep = (
# #         db.query(User)
# #         .filter(
# #             User.user_id == payload.rep_id,
# #             User.role == "rep",
# #             User.manager_id == manager.user_id,
# #         )
# #         .first()
# #     )
# #     if not rep:
# #         raise HTTPException(
# #             status_code=status.HTTP_400_BAD_REQUEST,
# #             detail="Representative not found under this manager",
# #         )

# #     jus = (
# #         db.query(JobUserStatus)
# #         .filter(
# #             JobUserStatus.job_id == payload.job_id,
# #             JobUserStatus.user_id == payload.rep_id,
# #         )
# #         .first()
# #     )

# #     if jus:
# #         jus.status = "not_applied"
# #         jus.reason = None
# #     else:
# #         jus = JobUserStatus(
# #             job_id=payload.job_id,
# #             user_id=payload.rep_id,
# #             status="not_applied",
# #             reason=None,
# #         )
# #         db.add(jus)

# #     db.commit()
# #     db.refresh(jus)

# #     return {"message": "Lead assigned", "job_id": jus.job_id, "rep_id": jus.user_id}


# # # ---------- Manager keyword assignment ----------

# # @router.get("/team-keywords", response_model=List[RepKeyword])
# # def get_team_keywords(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Return each rep's active keywords under this manager.
# #     """

# #     reps = (
# #         db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     )
# #     if not reps:
# #         return []

# #     rep_ids = [r.user_id for r in reps]

# #     rows = (
# #         db.query(
# #             User.user_id.label("rep_id"),
# #             User.email.label("rep_email"),
# #             User.username.label("rep_name"),
# #             JobKeyword.keyword_id,
# #             JobKeyword.keyword,
# #         )
# #         .join(UserKeyword, User.user_id == UserKeyword.user_id)
# #         .join(JobKeyword, UserKeyword.keyword_id == JobKeyword.keyword_id)
# #         .filter(
# #             User.user_id.in_(rep_ids),
# #             UserKeyword.deleted_at.is_(None),
# #         )
# #         .all()
# #     )

# #     result: List[RepKeyword] = []
# #     for r in rows:
# #         result.append(
# #             RepKeyword(
# #                 rep_id=r.rep_id,
# #                 rep_email=r.rep_email,
# #                 rep_name=r.rep_name,
# #                 keyword_id=r.keyword_id,
# #                 keyword=r.keyword,
# #             )
# #         )
# #     return result


# # @router.post("/assign-keywords", status_code=status.HTTP_200_OK)
# # def assign_keywords(
# #     payload: AssignKeywordsRequest,
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     """
# #     Set the exact keyword_ids for a given rep (under this manager).
# #     Existing UserKeyword rows are soft‑deleted via deleted_at if removed.
# #     """

# #     rep = (
# #         db.query(User)
# #         .filter(
# #             User.user_id == payload.rep_id,
# #             User.role == "rep",
# #             User.manager_id == manager.user_id,
# #         )
# #         .first()
# #     )
# #     if not rep:
# #         raise HTTPException(
# #             status_code=status.HTTP_400_BAD_REQUEST,
# #             detail="Representative not found under this manager",
# #         )

# #     existing = (
# #         db.query(UserKeyword)
# #         .filter(
# #             UserKeyword.user_id == payload.rep_id,
# #             UserKeyword.deleted_at.is_(None),
# #         )
# #         .all()
# #     )
# #     existing_ids = {uk.keyword_id for uk in existing}
# #     new_ids = set(payload.keyword_ids)

# #     # soft delete removed
# #     from datetime import datetime

# #     for uk in existing:
# #         if uk.keyword_id not in new_ids:
# #             uk.deleted_at = datetime.utcnow()

# #     # add new
# #     for kid in new_ids:
# #         if kid not in existing_ids:
# #             db.add(UserKeyword(user_id=payload.rep_id, keyword_id=kid))

# #     db.commit()
# #     return {"message": "Keywords updated"}


# # code 3 starts here 
# from typing import List, Optional

# from fastapi import APIRouter, Depends, HTTPException, status
# from pydantic import BaseModel
# from sqlalchemy.orm import Session

# from app.database import get_db
# from app.models import (
#     User,
#     Job,
#     JobUserStatus,
#     JobKeyword,
#     UserKeyword,
#     Recipient,          # <-- make sure this exists in models.py
# )
# from app.auth import get_current_user
# # from app.notifications import send_email  # <-- import your actual mailer

# router = APIRouter(prefix="/manager", tags=["Manager"])

# # ---------- Auth helper ----------

# def get_current_manager_or_admin(
#     current_user: User = Depends(get_current_user),
# ) -> User:
#     if current_user.role not in ("manager", "admin"):
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Not enough permissions",
#         )
#     return current_user

# # ---------- Schemas ----------

# class TeamMemberStats(BaseModel):
#     rep_id: int
#     rep_email: str
#     rep_name: str
#     total: int
#     applied: int
#     pending: int

# class PendingLeadResponse(BaseModel):
#     job_id: str
#     job_title: str
#     current_status: str
#     assignee_name: Optional[str] = None
#     assignee_email: Optional[str] = None

# class AssignLeadRequest(BaseModel):
#     job_id: str
#     rep_id: int

# class RepKeyword(BaseModel):
#     rep_id: int
#     rep_email: str
#     rep_name: str
#     keyword_id: int
#     keyword: str

# class AssignKeywordsRequest(BaseModel):
#     rep_id: int
#     keyword_ids: List[int]

# class SendKeywordMailRequest(BaseModel):
#     keyword_id: int
#     subject: str
#     body: str
#     recipient_ids: Optional[List[int]] = None  # optional filter

# # ---------- Team stats ----------

# @router.get("/team-stats", response_model=List[TeamMemberStats])
# def get_team_stats(
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     reps = (
#         db.query(User)
#         .filter(User.role == "rep", User.manager_id == manager.user_id)
#         .all()
#     )
#     if not reps:
#         return []

#     rep_ids = [r.user_id for r in reps]

#     statuses = (
#         db.query(JobUserStatus)
#         .filter(JobUserStatus.user_id.in_(rep_ids))
#         .all()
#     )

#     stats_by_rep = {
#         rep.user_id: {
#             "rep_id": rep.user_id,
#             "rep_email": rep.email,
#             "rep_name": rep.username,
#             "total": 0,
#             "applied": 0,
#             "pending": 0,
#         }
#         for rep in reps
#     }

#     for s in statuses:
#         rep_stats = stats_by_rep.get(s.user_id)
#         if not rep_stats:
#             continue
#         rep_stats["total"] += 1
#         if s.status == "applied":
#             rep_stats["applied"] += 1

#     for rep_stats in stats_by_rep.values():
#         rep_stats["pending"] = rep_stats["total"] - rep_stats["applied"]

#     return list(stats_by_rep.values())

# # ---------- Pending leads ----------

# @router.get("/pending-leads", response_model=List[PendingLeadResponse])
# def get_pending_leads(
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     reps = (
#         db.query(User)
#         .filter(User.role == "rep", User.manager_id == manager.user_id)
#         .all()
#     )
#     rep_ids = [r.user_id for r in reps]
#     if not rep_ids:
#         return []

#     rows = (
#         db.query(
#             JobUserStatus.job_id,
#             JobUserStatus.status,
#             User.username.label("assignee_name"),
#             User.email.label("assignee_email"),
#             Job.job_title,
#         )
#         .join(User, JobUserStatus.user_id == User.user_id)
#         .join(Job, JobUserStatus.job_id == Job.job_id)
#         .filter(JobUserStatus.user_id.in_(rep_ids))
#         .all()
#     )

#     pending_statuses = {"not_applied", "not_appropriate"}
#     result: List[PendingLeadResponse] = []

#     for job_id, status, assignee_name, assignee_email, job_title in rows:
#         if status in pending_statuses:
#             result.append(
#                 PendingLeadResponse(
#                     job_id=job_id,
#                     job_title=job_title or f"Job #{job_id}",
#                     current_status=status.upper().replace("_", " "),
#                     assignee_name=assignee_name,
#                     assignee_email=assignee_email,
#                 )
#             )

#     return result

# # ---------- Assign lead ----------

# @router.post("/assign-lead", status_code=status.HTTP_200_OK)
# def assign_lead(
#     payload: AssignLeadRequest,
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     job = db.query(Job).filter(Job.job_id == payload.job_id).first()
#     if not job:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Job not found",
#         )

#     rep = (
#         db.query(User)
#         .filter(
#             User.user_id == payload.rep_id,
#             User.role == "rep",
#             User.manager_id == manager.user_id,
#         )
#         .first()
#     )
#     if not rep:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Representative not found under this manager",
#         )

#     jus = (
#         db.query(JobUserStatus)
#         .filter(
#             JobUserStatus.job_id == payload.job_id,
#             JobUserStatus.user_id == payload.rep_id,
#         )
#         .first()
#     )

#     if jus:
#         jus.status = "not_applied"
#         jus.reason = None
#     else:
#         jus = JobUserStatus(
#             job_id=payload.job_id,
#             user_id=payload.rep_id,
#             status="not_applied",
#             reason=None,
#         )
#         db.add(jus)

#     db.commit()
#     db.refresh(jus)

#     return {"message": "Lead assigned", "job_id": jus.job_id, "rep_id": jus.user_id}

# # ---------- Manager keyword assignment ----------

# # @router.get("/team-keywords", response_model=List[RepKeyword])
# # def get_team_keywords(
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     reps = (
# #         db.query(User)
# #         .filter(User.role == "rep", User.manager_id == manager.user_id)
# #         .all()
# #     )
# #     if not reps:
# #         return []

# #     rep_ids = [r.user_id for r in reps]

# #     rows = (
# #         db.query(
# #             User.user_id.label("rep_id"),
# #             User.email.label("rep_email"),
# #             User.username.label("rep_name"),
# #             JobKeyword.keyword_id,
# #             JobKeyword.keyword,
# #         )
# #         .join(UserKeyword, User.user_id == UserKeyword.user_id)
# #         .join(JobKeyword, UserKeyword.keyword_id == JobKeyword.keyword_id)
# #         .filter(
# #             User.user_id.in_(rep_ids),
# #             UserKeyword.deleted_at.is_(None),
# #         )
# #         .all()
# #     )

# #     result: List[RepKeyword] = []
# #     for r in rows:
# #         result.append(
# #             RepKeyword(
# #                 rep_id=r.rep_id,
# #                 rep_email=r.rep_email,
# #                 rep_name=r.rep_name,
# #                 keyword_id=r.keyword_id,
# #                 keyword=r.keyword,
# #             )
# #         )
# #     return result

# # @router.post("/assign-keywords", status_code=status.HTTP_200_OK)
# # def assign_keywords(
# #     payload: AssignKeywordsRequest,
# #     db: Session = Depends(get_db),
# #     manager: User = Depends(get_current_manager_or_admin),
# # ):
# #     from datetime import datetime

# #     rep = (
# #         db.query(User)
# #         .filter(
# #             User.user_id == payload.rep_id,
# #             User.role == "rep",
# #             User.manager_id == manager.user_id,
# #         )
# #         .first()
# #     )
# #     if not rep:
# #         raise HTTPException(
# #             status_code=status.HTTP_400_BAD_REQUEST,
# #             detail="Representative not found under this manager",
# #         )

# #     existing = (
# #         db.query(UserKeyword)
# #         .filter(
# #             UserKeyword.user_id == payload.rep_id,
# #             UserKeyword.deleted_at.is_(None),
# #         )
# #         .all()
# #     )
# #     existing_ids = {uk.keyword_id for uk in existing}
# #     new_ids = set(payload.keyword_ids)

# #     # soft delete removed
# #     for uk in existing:
# #         if uk.keyword_id not in new_ids:
# #             uk.deleted_at = datetime.utcnow()

# #     # add new
# #     for kid in new_ids:
# #         if kid not in existing_ids:
# #             db.add(UserKeyword(user_id=payload.rep_id, keyword_id=kid))

# #     db.commit()
# #     return {"message": "Keywords updated"}

# @router.post("/assign-keywords", status_code=status.HTTP_200_OK)
# def assign_keywords(
#     payload: AssignKeywordsRequest,
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     from datetime import datetime

#     # Validate rep belongs to this manager
#     rep = (
#         db.query(User)
#         .filter(
#             User.user_id == payload.rep_id,
#             User.role == "rep",
#             User.manager_id == manager.user_id,
#         )
#         .first()
#     )
#     if not rep:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Representative not found under this manager",
#         )

#     # Get existing keyword assignments for this rep
#     existing = (
#         db.query(UserKeyword)
#         .filter(
#             UserKeyword.user_id == payload.rep_id,
#             UserKeyword.deleted_at.is_(None),
#         )
#         .all()
#     )
#     existing_ids = {uk.keyword_id for uk in existing}
#     new_ids = set(payload.keyword_ids)

#     # Soft delete removed keywords
#     for uk in existing:
#         if uk.keyword_id not in new_ids:
#             uk.deleted_at = datetime.utcnow()

#     # Add new keywords
#     for kid in new_ids:
#         if kid not in existing_ids:
#             db.add(UserKeyword(user_id=payload.rep_id, keyword_id=kid))

#     db.commit()
#     return {"message": "Keywords updated"}


# @router.get("/team-keywords", response_model=List[RepKeyword])
# def get_team_keywords(
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     from collections import defaultdict

#     # Get all reps under this manager, with optional keywords
#     rows = (
#         db.query(
#             User.user_id.label("rep_id"),
#             User.email.label("rep_email"),
#             User.username.label("rep_name"),
#             JobKeyword.keyword_id,
#             JobKeyword.keyword,
#         )
#         .filter(
#             User.role == "rep",
#             User.manager_id == manager.user_id,
#         )
#         .outerjoin(
#             UserKeyword,
#             (User.user_id == UserKeyword.user_id)
#             & (UserKeyword.deleted_at.is_(None)),
#         )
#         .outerjoin(
#             JobKeyword,
#             UserKeyword.keyword_id == JobKeyword.keyword_id,
#         )
#         .all()
#     )

#     if not rows:
#         return []

#     # Group rows by rep so every rep appears at least once
#     by_rep = defaultdict(list)
#     for r in rows:
#         by_rep[r.rep_id].append(r)

#     result: List[RepKeyword] = []

#     for rep_id, rep_rows in by_rep.items():
#         base = rep_rows[0]
#         real_rows = [r for r in rep_rows if r.keyword_id is not None]

#         if not real_rows:
#             # Rep has no keywords yet: still return one entry
#             result.append(
#                 RepKeyword(
#                     rep_id=rep_id,
#                     rep_email=base.rep_email,
#                     rep_name=base.rep_name,
#                     keyword_id=0,   # sentinel
#                     keyword="",    # sentinel
#                 )
#             )
#         else:
#             for r in real_rows:
#                 result.append(
#                     RepKeyword(
#                         rep_id=rep_id,
#                         rep_email=r.rep_email,
#                         rep_name=r.rep_name,
#                         keyword_id=r.keyword_id,
#                         keyword=r.keyword,
#                     )
#                 )

#     return result


# # ---------- Send mails based on keyword (existing tables only) ----------

# @router.post("/send-mails-for-keyword", status_code=status.HTTP_200_OK)
# def send_mails_for_keyword(
#     payload: SendKeywordMailRequest,
#     db: Session = Depends(get_db),
#     manager: User = Depends(get_current_manager_or_admin),
# ):
#     # 1. keyword must exist
#     keyword = (
#         db.query(JobKeyword)
#         .filter(JobKeyword.keyword_id == payload.keyword_id)
#         .first()
#     )
#     if not keyword:
#         raise HTTPException(status_code=404, detail="Keyword not found")

#     # 2. reps under this manager that have this keyword assigned
#     reps = (
#         db.query(User)
#         .join(UserKeyword, User.user_id == UserKeyword.user_id)
#         .filter(
#             User.manager_id == manager.user_id,
#             UserKeyword.keyword_id == payload.keyword_id,
#             UserKeyword.deleted_at.is_(None),
#         )
#         .all()
#     )

#     # 3. recipients (reuse existing recipients table)
#     q = db.query(Recipient)
#     if payload.recipient_ids:
#         q = q.filter(Recipient.id.in_(payload.recipient_ids))
#     recipients = q.all()

#     # 4. send emails (replace with your concrete mailer)
#     sent = 0
#     for rec in recipients:
#         # Example: simple blast; customize as needed
#         # send_email(rec.email, payload.subject, payload.body)
#         sent += 1

#     return {"sent": sent, "keyword": keyword.keyword}


from typing import List, Optional
from datetime import datetime
import json
import logging

from fastapi import APIRouter, Depends, HTTPException, status, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import (
    User,
    Job,
    JobUserStatus,
    JobKeyword,
    UserKeyword,
    JobKeywordMapping,
    Recipient,
)
from app.auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/manager", tags=["Manager"])


# ---------- Auth helper ----------

def get_current_manager_or_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.role not in ("manager", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user


# ---------- Schemas ----------

class TeamMemberStats(BaseModel):
    rep_id: int
    rep_email: str
    rep_name: str
    total: int
    applied: int
    pending: int
    not_appropriate: int


class AssignedRep(BaseModel):
    rep_id: int
    rep_name: str


class PendingLeadResponse(BaseModel):
    job_id: str  # ✅ Changed from int to str - job_id is a string in DB and can be >20 digits
    job_title: str
    job_url: Optional[str] = None
    scraped_at: Optional[str] = None
    current_status: str
    assigned_rep: Optional[AssignedRep] = None


class AssignLeadRequest(BaseModel):
    job_id: str  # ✅ Changed from int to str - job_id is a string in DB
    rep_id: Optional[int] = None  # None = unassign


class RepKeyword(BaseModel):
    rep_id: int
    rep_email: str
    rep_name: str
    keyword_id: int
    keyword: str


class AssignKeywordsRequest(BaseModel):
    rep_id: int
    keyword_ids: List[int]


class SendKeywordMailRequest(BaseModel):
    keyword_id: int
    subject: str
    body: str
    recipient_ids: Optional[List[int]] = None


# ---------- NEW: Manager Stats Endpoint ----------

@router.get("/stats")
def get_manager_stats(
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get aggregated job statistics for manager's team.
    Shows total jobs visible to all reps under this manager.
    """
    
    # Get reps under this manager
    if manager.role == "admin":
        reps = db.query(User).filter(User.role == "rep").all()
    else:
        reps = db.query(User).filter(
            User.role == "rep",
            User.manager_id == manager.user_id
        ).all()
    
    if not reps:
        return {
            "total": 0,
            "applied": 0,
            "pending": 0,
            "not_appropriate": 0
        }
    
    rep_ids = [r.user_id for r in reps]
    
    # Get all keywords for team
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
            "not_appropriate": 0
        }
    
    # Get all jobs matching team's keywords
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
            "not_appropriate": 0
        }
    
    # Get all statuses from team members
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
    
    # Count by final status
    applied = sum(1 for status in job_status_priority.values() if status == "applied")
    not_appropriate = sum(1 for status in job_status_priority.values() if status == "not appropriate")
    
    # Pending = jobs without any status OR with "not applied"
    # NOTE: pending_approval removed from pending count
    pending = sum(
        1 for job_id in job_ids
        if job_status_priority.get(job_id) in [None, "not applied"]
    )
    
    return {
        "total": total,
        "applied": applied,
        "pending": pending,
        "not_appropriate": not_appropriate
    }


# ---------- Team stats ----------

@router.get("/team-stats", response_model=List[TeamMemberStats])
def get_team_stats(
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Per-rep job stats for all reps under this manager.
    Shows all jobs visible to each rep based on their keywords.
    """
    
    # Get reps under this manager
    reps = (
        db.query(User)
        .filter(User.role == "rep", User.manager_id == manager.user_id)
        .all()
    )
    
    if not reps:
        return []
    
    stats_by_rep = {}
    
    for rep in reps:
        # Get keywords for this rep
        rep_keyword_ids = (
            db.query(UserKeyword.keyword_id)
            .filter(
                UserKeyword.user_id == rep.user_id,
                UserKeyword.deleted_at.is_(None)
            )
            .all()
        )
        rep_keyword_ids = [k.keyword_id for k in rep_keyword_ids]
        
        if not rep_keyword_ids:
            # Rep has no keywords - no jobs visible
            stats_by_rep[rep.user_id] = {
                "rep_id": rep.user_id,
                "rep_email": rep.email,
                "rep_name": rep.username,
                "total": 0,
                "applied": 0,
                "pending": 0,
                "not_appropriate": 0,
            }
            continue
        
        # Get all jobs matching this rep's keywords
        jobs = (
            db.query(Job)
            .join(JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id)
            .filter(
                JobKeywordMapping.keyword_id.in_(rep_keyword_ids),
                Job.deleted_at.is_(None)
            )
            .distinct()
            .all()
        )
        
        job_ids = [j.job_id for j in jobs]
        
        # Get all statuses for these jobs by this rep
        statuses = (
            db.query(JobUserStatus)
            .filter(
                JobUserStatus.user_id == rep.user_id,
                JobUserStatus.job_id.in_(job_ids) if job_ids else False
            )
            .all()
        )
        
        # Count by status
        status_map = {s.job_id: s.status for s in statuses}
        
        applied = sum(1 for status in status_map.values() if status == "applied")
        not_appropriate = sum(1 for status in status_map.values() if status == "not appropriate")
        # ✅ COMMENTED OUT: pending_approval count - kept for future scope
        # pending_approval = sum(1 for status in status_map.values() if status == "pending_approval")
        
        # Pending = jobs without status OR status in ["not applied"]
        # NOTE: pending_approval removed from pending count
        pending = sum(
            1 for job_id in job_ids 
            if status_map.get(job_id) in [None, "not applied"]
        )
        
        stats_by_rep[rep.user_id] = {
            "rep_id": rep.user_id,
            "rep_email": rep.email,
            "rep_name": rep.username,
            "total": len(job_ids),
            "applied": applied,
            "pending": pending,
            "not_appropriate": not_appropriate,
        }
    
    return list(stats_by_rep.values())


@router.get("/pending-leads", response_model=List[PendingLeadResponse])
def get_pending_leads(
    show_unassigned_only: bool = Query(False, description="If true, only show unassigned leads"),
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get all leads for manager's team with assignment status.
    By default shows all leads; set show_unassigned_only=true to filter unassigned only.
    """
    # Get reps under this manager
    reps = (
        db.query(User)
        .filter(User.role == "rep", User.manager_id == manager.user_id)
        .all()
    )
    
    if not reps:
        return []
    
    rep_ids = [r.user_id for r in reps]
    
    # Get all jobs matching team's keywords
    jobs = (
        db.query(Job)
        .join(JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id)
        .join(UserKeyword, JobKeywordMapping.keyword_id == UserKeyword.keyword_id)
        .filter(
            UserKeyword.user_id.in_(rep_ids),
            UserKeyword.deleted_at.is_(None),
            Job.deleted_at.is_(None)
        )
        .distinct()
        .all()
    )
    
    if not jobs:
        return []
    
    job_ids = [j.job_id for j in jobs]
    
    # Get assignments (status = "assigned")
    assignments = (
        db.query(JobUserStatus)
        .filter(
            JobUserStatus.job_id.in_(job_ids),
            JobUserStatus.status == "assigned"
        )
        .all()
    )
    
    assignment_map = {a.job_id: a for a in assignments}
    
    # Get all statuses for these jobs
    all_statuses = (
        db.query(JobUserStatus)
        .filter(JobUserStatus.job_id.in_(job_ids))
        .all()
    )
    
    status_map = {}
    for s in all_statuses:
        if s.job_id not in status_map:
            status_map[s.job_id] = {}
        status_map[s.job_id][s.user_id] = s.status
    
    # ✅ FIXED: Build priority-based status aggregation (same logic as job detail page)
    # Priority: applied > not appropriate > not applied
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
            elif status == "not applied" and current is None:
                job_status_priority[job_id] = "not applied"
    
    # Build response
    result = []
    for job in jobs:
        assignment = assignment_map.get(job.job_id)
        
        assigned_rep = None
        current_status = "not_applied"
        
        if assignment:
            # Job is assigned
            if show_unassigned_only:
                continue  # Skip assigned jobs if filtering for unassigned only
                
            rep = db.query(User).filter(User.user_id == assignment.user_id).first()
            if rep:
                assigned_rep = AssignedRep(
                    rep_id=rep.user_id,
                    rep_name=rep.username or rep.email
                )
        
        # ✅ FIXED: Use priority-based status (same logic as job detail page)
        # This ensures status matches what's shown on the job detail page
        priority_status = job_status_priority.get(job.job_id)
        if priority_status:
            current_status = priority_status
        else:
            # If no status found, check if there's an assigned rep's status as fallback
            if assignment:
                rep_status = status_map.get(job.job_id, {}).get(assignment.user_id, "not_applied")
                current_status = rep_status
        
        result.append(
            PendingLeadResponse(
                job_id=job.job_id,
                job_title=job.job_title,
                job_url=job.job_url,
                scraped_at=job.scraped_at.isoformat() if job.scraped_at else None,
                current_status=current_status.upper().replace("_", " "),
                assigned_rep=assigned_rep
            )
        )
    
    return result


# ---------- Assign/Unassign/Reassign lead ----------

@router.post("/assign-lead", status_code=status.HTTP_200_OK)
def assign_lead(
    payload: AssignLeadRequest,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Assign, reassign, or unassign a job to a rep.
    - If rep_id is provided: assign/reassign job to that rep
    - If rep_id is None: unassign job (remove assignment)
    
    Only one rep can be assigned per job at a time.
    This is for workflow management - doesn't affect keyword-based visibility.
    """
    # Verify job exists
    job = db.query(Job).filter(
        Job.job_id == payload.job_id,
        Job.deleted_at.is_(None)
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    # If unassigning (rep_id is None)
    if payload.rep_id is None:
        existing = (
            db.query(JobUserStatus)
            .filter(
                JobUserStatus.job_id == payload.job_id,
                JobUserStatus.status == "assigned"
            )
            .first()
        )
        
        if existing:
            db.delete(existing)
            db.commit()
            return {"message": "Lead unassigned successfully"}
        else:
            return {"message": "No assignment found for this lead"}
    
    # If assigning/reassigning
    # Verify rep exists and belongs to this manager
    rep = (
        db.query(User)
        .filter(
            User.user_id == payload.rep_id,
            User.role == "rep",
            User.manager_id == manager.user_id,
        )
        .first()
    )
    
    if not rep:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Representative not found under this manager"
        )
    
    # Check if job is already assigned to someone
    existing = (
        db.query(JobUserStatus)
        .filter(
            JobUserStatus.job_id == payload.job_id,
            JobUserStatus.status == "assigned"
        )
        .first()
    )
    
    if existing:
        # Reassign to new rep
        existing.user_id = payload.rep_id
        existing.updated_at = datetime.utcnow()
        action = "reassigned"
    else:
        # First assignment
        new_assignment = JobUserStatus(
            job_id=payload.job_id,
            user_id=payload.rep_id,
            status="assigned",
            created_at=datetime.utcnow()
        )
        db.add(new_assignment)
        action = "assigned"
    
    db.commit()
    
    return {
        "message": f"Lead {action} successfully",
        "rep_id": payload.rep_id,
        "rep_name": rep.username or rep.email
    }


# ---------- Keyword assignment ----------

@router.get("/team-keywords", response_model=List[RepKeyword])
def get_team_keywords(
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    from collections import defaultdict

    # Get all reps under this manager, with optional keywords
    rows = (
        db.query(
            User.user_id.label("rep_id"),
            User.email.label("rep_email"),
            User.username.label("rep_name"),
            JobKeyword.keyword_id,
            JobKeyword.keyword,
        )
        .filter(
            User.role == "rep",
            User.manager_id == manager.user_id,
        )
        .outerjoin(
            UserKeyword,
            (User.user_id == UserKeyword.user_id)
            & (UserKeyword.deleted_at.is_(None)),
        )
        .outerjoin(
            JobKeyword,
            UserKeyword.keyword_id == JobKeyword.keyword_id,
        )
        .all()
    )

    if not rows:
        return []

    # Group rows by rep so every rep appears at least once
    by_rep = defaultdict(list)
    for r in rows:
        by_rep[r.rep_id].append(r)

    result: List[RepKeyword] = []

    for rep_id, rep_rows in by_rep.items():
        base = rep_rows[0]
        real_rows = [r for r in rep_rows if r.keyword_id is not None]

        if not real_rows:
            # Rep has no keywords yet: still return one entry
            result.append(
                RepKeyword(
                    rep_id=rep_id,
                    rep_email=base.rep_email,
                    rep_name=base.rep_name,
                    keyword_id=0,
                    keyword="",
                )
            )
        else:
            for r in real_rows:
                result.append(
                    RepKeyword(
                        rep_id=rep_id,
                        rep_email=r.rep_email,
                        rep_name=r.rep_name,
                        keyword_id=r.keyword_id,
                        keyword=r.keyword,
                    )
                )

    return result


@router.post("/assign-keywords", status_code=status.HTTP_200_OK)
def assign_keywords(
    payload: AssignKeywordsRequest,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    # Validate rep belongs to this manager
    rep = (
        db.query(User)
        .filter(
            User.user_id == payload.rep_id,
            User.role == "rep",
            User.manager_id == manager.user_id,
        )
        .first()
    )
    if not rep:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Representative not found under this manager",
        )

    # Get existing keyword assignments for this rep (both active and soft-deleted)
    existing_all = (
        db.query(UserKeyword)
        .filter(
            UserKeyword.user_id == payload.rep_id,
        )
        .all()
    )
    
    # Separate active and soft-deleted keywords
    existing_active = [uk for uk in existing_all if uk.deleted_at is None]
    existing_deleted = {uk.keyword_id: uk for uk in existing_all if uk.deleted_at is not None}
    existing_active_ids = {uk.keyword_id for uk in existing_active}
    new_ids = set(payload.keyword_ids)

    # Soft delete removed keywords
    for uk in existing_active:
        if uk.keyword_id not in new_ids:
            uk.deleted_at = datetime.utcnow()

    # Add new keywords or restore soft-deleted ones
    for kid in new_ids:
        if kid not in existing_active_ids:
            # Check if this keyword was previously soft-deleted
            if kid in existing_deleted:
                # Restore the soft-deleted record
                existing_deleted[kid].deleted_at = None
            else:
                # Create a new record
                db.add(UserKeyword(user_id=payload.rep_id, keyword_id=kid))

    db.commit()
    
    # ✅ AUTO-CREATE/UPDATE RECIPIENT: When keywords are assigned, automatically create/update recipient
    # This ensures sales reps receive email notifications for jobs matching their keywords
    
    # Get all active keyword IDs for this rep
    active_keyword_ids = (
        db.query(UserKeyword.keyword_id)
        .filter(
            UserKeyword.user_id == payload.rep_id,
            UserKeyword.deleted_at.is_(None)
        )
        .all()
    )
    keyword_ids_list = [kw.keyword_id for kw in active_keyword_ids]
    
    # Get or create recipient for this rep
    recipient = (
        db.query(Recipient)
        .filter(
            Recipient.user_id == payload.rep_id,
            Recipient.deleted_at.is_(None)
        )
        .first()
    )
    
    if recipient:
        # Update existing recipient with current keyword_ids
        recipient.keyword_ids = json.dumps(keyword_ids_list) if keyword_ids_list else None
        logger.info(f"Updated recipient for rep {payload.rep_id} with {len(keyword_ids_list)} keywords")
    else:
        # Create new recipient with keyword_ids
        recipient = Recipient(
            user_id=payload.rep_id,
            email=rep.email,
            name=rep.username,
            keyword_ids=json.dumps(keyword_ids_list) if keyword_ids_list else None
        )
        db.add(recipient)
        logger.info(f"Created recipient for rep {payload.rep_id} with {len(keyword_ids_list)} keywords")
    
    db.commit()
    
    return {"message": "Keywords updated"}


# ---------- Team performance ----------

@router.get("/team-performance")
def get_team_performance(
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    """
    Get performance stats for all reps under this manager.
    Admins can see all reps across all managers.
    """
    
    # Get reps under this manager
    if manager.role == "admin":
        reps = db.query(User).filter(User.role == "rep").all()
    else:
        reps = db.query(User).filter(
            User.role == "rep",
            User.manager_id == manager.user_id
        ).all()
    
    rep_stats = []
    
    for rep in reps:
        # Get keywords for this rep
        rep_keyword_ids = (
            db.query(UserKeyword.keyword_id)
            .filter(
                UserKeyword.user_id == rep.user_id,
                UserKeyword.deleted_at.is_(None)
            )
            .all()
        )
        rep_keyword_ids = [k.keyword_id for k in rep_keyword_ids]
        
        if not rep_keyword_ids:
            rep_stats.append({
                "user_id": rep.user_id,
                "username": rep.username,
                "email": rep.email,
                "total_jobs": 0,
                "applied": 0,
                "pending": 0,
                "not_appropriate": 0,
                "win_rate": 0
            })
            continue
        
        # Get all visible jobs for this rep
        jobs = (
            db.query(Job)
            .join(JobKeywordMapping, Job.job_id == JobKeywordMapping.job_id)
            .filter(
                JobKeywordMapping.keyword_id.in_(rep_keyword_ids),
                Job.deleted_at.is_(None)
            )
            .distinct()
            .all()
        )
        
        job_ids = [j.job_id for j in jobs]
        
        # Get job status counts for this rep (count unique jobs, not status entries)
        # Note: Each rep can only have one status per job, so counting JobUserStatus entries is correct
        applied_count = db.query(func.count(JobUserStatus.job_id)).filter(
            JobUserStatus.user_id == rep.user_id,
            JobUserStatus.job_id.in_(job_ids) if job_ids else False,
            JobUserStatus.status == "applied"
        ).scalar() or 0
        
        not_appropriate_count = db.query(func.count(JobUserStatus.job_id)).filter(
            JobUserStatus.user_id == rep.user_id,
            JobUserStatus.job_id.in_(job_ids) if job_ids else False,
            JobUserStatus.status == "not appropriate"
        ).scalar() or 0
        
        # ✅ COMMENTED OUT: pending_approval count - kept for future scope
        # pending_approval_count = db.query(func.count(JobUserStatus.job_id)).filter(
        #     JobUserStatus.user_id == rep.user_id,
        #     JobUserStatus.job_id.in_(job_ids) if job_ids else False,
        #     JobUserStatus.status == "pending_approval"
        # ).scalar() or 0
        
        # Pending = total - applied - not_appropriate
        # NOTE: Any jobs with "pending_approval" status will be counted in pending
        # This is acceptable since pending_approval is disabled, but if any exist in DB, they'll be in pending
        pending_count = len(job_ids) - applied_count - not_appropriate_count
        
        # Calculate win rate (applied / total jobs visible)
        total = len(job_ids)
        win_rate = round((applied_count / total * 100) if total > 0 else 0, 1)
        
        rep_stats.append({
            "user_id": rep.user_id,
            "username": rep.username,
            "email": rep.email,
            "total_jobs": total,
            "applied": applied_count,
            "pending": pending_count,
            "not_appropriate": not_appropriate_count,
            # ✅ COMMENTED OUT: pending_approval field - kept for future scope
            # "pending_approval": pending_approval_count,
            "win_rate": win_rate
        })
    
    # Sort by applied count (most active first)
    rep_stats.sort(key=lambda x: x["applied"], reverse=True)
    
    return {"reps": rep_stats}


# ---------- Send mails based on keyword ----------

@router.post("/send-mails-for-keyword", status_code=status.HTTP_200_OK)
def send_mails_for_keyword(
    payload: SendKeywordMailRequest,
    db: Session = Depends(get_db),
    manager: User = Depends(get_current_manager_or_admin),
):
    # 1. keyword must exist
    keyword = (
        db.query(JobKeyword)
        .filter(JobKeyword.keyword_id == payload.keyword_id)
        .first()
    )
    if not keyword:
        raise HTTPException(status_code=404, detail="Keyword not found")

    # 2. reps under this manager that have this keyword assigned
    reps = (
        db.query(User)
        .join(UserKeyword, User.user_id == UserKeyword.user_id)
        .filter(
            User.manager_id == manager.user_id,
            UserKeyword.keyword_id == payload.keyword_id,
            UserKeyword.deleted_at.is_(None),
        )
        .all()
    )

    # 3. recipients (reuse existing recipients table)
    q = db.query(Recipient)
    if payload.recipient_ids:
        q = q.filter(Recipient.id.in_(payload.recipient_ids))
    recipients = q.all()

    # 4. send emails (replace with your concrete mailer)
    sent = 0
    for rec in recipients:
        # Example: simple blast; customize as needed
        # send_email(rec.email, payload.subject, payload.body)
        sent += 1

    return {"sent": sent, "keyword": keyword.keyword}
