# app/models.py

from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey, VARCHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

    # Role-based access
    role = Column(String(50), nullable=False, default="rep")  # 'admin' | 'manager' | 'rep'
    manager_id = Column(Integer, ForeignKey("users.user_id"), nullable=True, index=True)

    # Relationships
    user_keywords = relationship("UserKeyword", back_populates="user", cascade="all, delete-orphan")
    job_statuses = relationship("JobUserStatus", back_populates="user", cascade="all, delete-orphan")
    recipients = relationship("Recipient", back_populates="user", cascade="all, delete-orphan")

    # Self-referential relationships for manager-rep hierarchy
    manager = relationship(
        "User",
        remote_side=[user_id],
        back_populates="representatives",
        uselist=False,
    )
    representatives = relationship(
        "User",
        back_populates="manager",
        foreign_keys=[manager_id],
        cascade="all",
    )


class JobKeyword(Base):
    __tablename__ = "job_keywords"

    keyword_id = Column(Integer, primary_key=True, index=True)
    keyword = Column(String(255), unique=True, nullable=False, index=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

    # Relationships
    user_keywords = relationship("UserKeyword", back_populates="keyword", cascade="all, delete-orphan")
    job_mappings = relationship("JobKeywordMapping", back_populates="keyword", cascade="all, delete-orphan")


class Job(Base):
    __tablename__ = "jobs"

    job_id = Column(String, primary_key=True, index=True)
    job_title = Column(String(255), nullable=False)
    job_description = Column(Text)
    job_url = Column(String(255))
    scraped_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    deleted_at = Column(TIMESTAMP, nullable=True)

    # Last keyword that created/updated this job (for scraper compatibility)
    keyword_id = Column(Integer, nullable=True)

    # Relationships
    keyword_mappings = relationship("JobKeywordMapping", back_populates="job", cascade="all, delete-orphan")
    user_statuses = relationship("JobUserStatus", back_populates="job", cascade="all, delete-orphan")
    notifications = relationship("RecipientJobNotification", back_populates="job", cascade="all, delete-orphan")


class UserKeyword(Base):
    __tablename__ = "user_keywords"

    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
    keyword_id = Column(Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True)
    deleted_at = Column(TIMESTAMP, nullable=True)

    # Relationships
    user = relationship("User", back_populates="user_keywords")
    keyword = relationship("JobKeyword", back_populates="user_keywords")


class JobKeywordMapping(Base):
    __tablename__ = "job_keyword_mapping"

    job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True)
    keyword_id = Column(Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True)

    # Relationships
    job = relationship("Job", back_populates="keyword_mappings")
    keyword = relationship("JobKeyword", back_populates="job_mappings")


class JobUserStatus(Base):
    __tablename__ = "job_user_status"

    job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
    status = Column(VARCHAR(50), nullable=False)
    reason = Column(Text, nullable=True)  # Reason for "not appropriate" status
    updated_at = Column(TIMESTAMP, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

    # Relationships
    job = relationship("Job", back_populates="user_statuses")
    user = relationship("User", back_populates="job_statuses")


class Recipient(Base):
    __tablename__ = "recipients"

    recipient_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    email = Column(String(255), nullable=False)
    name = Column(String(255), nullable=True)
    keyword_ids = Column(Text, nullable=True)  # JSON array of keyword IDs as string
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    deleted_at = Column(TIMESTAMP, nullable=True)

    # Relationships
    user = relationship("User", back_populates="recipients")
    notifications = relationship("RecipientJobNotification", back_populates="recipient", cascade="all, delete-orphan")


class RecipientJobNotification(Base):
    __tablename__ = "recipient_job_notifications"

    notification_id = Column(Integer, primary_key=True, index=True)
    recipient_id = Column(Integer, ForeignKey("recipients.recipient_id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(VARCHAR(50), nullable=False, default='pending')  # 'pending' or 'notified'
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    notified_at = Column(TIMESTAMP, nullable=True)

    # Relationships
    recipient = relationship("Recipient", back_populates="notifications")
    job = relationship("Job", back_populates="notifications")


# ============================================
# NEW: Approval Requests for "Not Appropriate" Status
# ============================================

class ApprovalRequest(Base):
    __tablename__ = "approval_requests"
    
    request_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(255), ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    manager_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    
    reason = Column(Text, nullable=False)  # Rep's reason for marking as "not appropriate"
    status = Column(String(50), nullable=False, default="pending")  # "pending", "approved", "rejected"
    manager_feedback = Column(Text, nullable=True)  # Manager's feedback when rejecting
    
    requested_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False)
    resolved_at = Column(TIMESTAMP, nullable=True)
    
    # Relationships
    job = relationship("Job", backref="approval_requests")
    requester = relationship("User", foreign_keys=[user_id], backref="approval_requests_made")
    manager = relationship("User", foreign_keys=[manager_id], backref="approval_requests_received")
    
    def __repr__(self):
        return f"<ApprovalRequest(request_id={self.request_id}, job_id={self.job_id}, status={self.status})>"


# ============================================
# DEPRECATED: Old Status Approval Request (Keep for backward compatibility)
# ============================================

class StatusApprovalRequest(Base):
    __tablename__ = "status_approval_requests"

    request_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    requested_status = Column(String(50), nullable=False)
    requested_reason = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    resolved_at = Column(TIMESTAMP, nullable=True)
    resolved_by = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    resolution = Column(String(50), nullable=True)  # 'approved' | 'rejected'
