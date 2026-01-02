# from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey, VARCHAR
# from sqlalchemy.orm import relationship
# from sqlalchemy.sql import func
# from app.database import Base


# class User(Base):
#     __tablename__ = "users"

#     user_id = Column(Integer, primary_key=True, index=True)
#     username = Column(String(255), nullable=False)
#     email = Column(String(255), unique=True, nullable=False, index=True)
#     password_hash = Column(String(255), nullable=False)  # Added for authentication
#     created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

#     # Relationships
#     user_keywords = relationship("UserKeyword", back_populates="user", cascade="all, delete-orphan")
#     job_statuses = relationship("JobUserStatus", back_populates="user", cascade="all, delete-orphan")
#     recipients = relationship("Recipient", back_populates="user", cascade="all, delete-orphan")


# class JobKeyword(Base):
#     __tablename__ = "job_keywords"

#     keyword_id = Column(Integer, primary_key=True, index=True)
#     keyword = Column(String(255), unique=True, nullable=False, index=True)
#     created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

#     # Relationships
#     user_keywords = relationship("UserKeyword", back_populates="keyword", cascade="all, delete-orphan")
#     job_mappings = relationship("JobKeywordMapping", back_populates="keyword", cascade="all, delete-orphan")


# class Job(Base):
#     __tablename__ = "jobs"

#     job_id = Column(String, primary_key=True, index=True)
#     job_title = Column(String(255), nullable=False)
#     job_description = Column(Text)
#     job_url = Column(String(255))
#     scraped_at = Column(TIMESTAMP, server_default=func.current_timestamp())
#     deleted_at = Column(TIMESTAMP, nullable=True)

#     # Relationships
#     keyword_mappings = relationship("JobKeywordMapping", back_populates="job", cascade="all, delete-orphan")
#     user_statuses = relationship("JobUserStatus", back_populates="job", cascade="all, delete-orphan")
    
#     # notifications = relationship("RecipientJobNotification", back_populates="job", cascade="all, delete-orphan")

#     notifications = relationship(
#     "RecipientJobNotification",
#     back_populates="job",
#     passive_deletes=True)



# class UserKeyword(Base):
#     __tablename__ = "user_keywords"

#     user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
#     keyword_id = Column(Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True)
#     deleted_at = Column(TIMESTAMP, nullable=True)

#     # Relationships
#     user = relationship("User", back_populates="user_keywords")
#     keyword = relationship("JobKeyword", back_populates="user_keywords")


# class JobKeywordMapping(Base):
#     __tablename__ = "job_keyword_mapping"

#     job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True)
#     keyword_id = Column(Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True)

#     # Relationships
#     job = relationship("Job", back_populates="keyword_mappings")
#     keyword = relationship("JobKeyword", back_populates="job_mappings")


# class JobUserStatus(Base):
#     __tablename__ = "job_user_status"

#     job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True)
#     user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True)
#     status = Column(VARCHAR(50), nullable=False)
#     reason = Column(Text, nullable=True)  # Reason for "not appropriate" status
#     updated_at = Column(TIMESTAMP, server_default=func.current_timestamp(), onupdate=func.current_timestamp())

#     # Relationships
#     job = relationship("Job", back_populates="user_statuses")
#     user = relationship("User", back_populates="job_statuses")


# class Recipient(Base):
#     __tablename__ = "recipients"

#     recipient_id = Column(Integer, primary_key=True, index=True)
#     user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
#     email = Column(String(255), nullable=False)
#     name = Column(String(255), nullable=True)
#     keyword_ids = Column(Text, nullable=True)  # JSON array of keyword IDs as string
#     created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
#     deleted_at = Column(TIMESTAMP, nullable=True)

#     # Relationships
#     user = relationship("User", back_populates="recipients")

#     # notifications = relationship("RecipientJobNotification", back_populates="recipient", cascade="all, delete-orphan")

#     notifications = relationship(
#     "RecipientJobNotification",
#     back_populates="recipient",
#     passive_deletes=True)



# class RecipientJobNotification(Base):
#     __tablename__ = "recipient_job_notifications"

#     notification_id = Column(Integer, primary_key=True, index=True)
#     recipient_id = Column(Integer, ForeignKey("recipients.recipient_id", ondelete="CASCADE"), nullable=False, index=True)
#     job_id = Column(String, ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
#     status = Column(VARCHAR(50), nullable=False, default='pending')  # 'pending' or 'notified'
#     created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
#     notified_at = Column(TIMESTAMP, nullable=True)

#     # Relationships
#     recipient = relationship("Recipient", back_populates="notifications")
#     job = relationship("Job", back_populates="notifications")


from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey, VARCHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


# =========================
# User
# =========================

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

    user_keywords = relationship(
        "UserKeyword", back_populates="user", cascade="all, delete-orphan"
    )
    job_statuses = relationship(
        "JobUserStatus", back_populates="user", cascade="all, delete-orphan"
    )
    recipients = relationship(
        "Recipient", back_populates="user", cascade="all, delete-orphan"
    )


# =========================
# Job Keyword
# =========================

class JobKeyword(Base):
    __tablename__ = "job_keywords"

    keyword_id = Column(Integer, primary_key=True, index=True)
    keyword = Column(String(255), unique=True, nullable=False, index=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())

    user_keywords = relationship(
        "UserKeyword", back_populates="keyword", cascade="all, delete-orphan"
    )
    job_mappings = relationship(
        "JobKeywordMapping", back_populates="keyword", cascade="all, delete-orphan"
    )


# =========================
# Job
# =========================

class Job(Base):
    __tablename__ = "jobs"

    job_id = Column(String(255), primary_key=True, index=True)  # ✅ string job id
    job_title = Column(String(255), nullable=False)
    job_description = Column(Text)
    job_url = Column(String(255))
    scraped_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    deleted_at = Column(TIMESTAMP, nullable=True)

    keyword_mappings = relationship(
        "JobKeywordMapping", back_populates="job", cascade="all, delete-orphan"
    )
    user_statuses = relationship(
        "JobUserStatus", back_populates="job", cascade="all, delete-orphan"
    )
    notifications = relationship(
        "RecipientJobNotification",
        back_populates="job",
        passive_deletes=True
    )


# =========================
# User ↔ Keyword
# =========================

class UserKeyword(Base):
    __tablename__ = "user_keywords"

    user_id = Column(
        Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True
    )
    keyword_id = Column(
        Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True
    )
    deleted_at = Column(TIMESTAMP, nullable=True)

    user = relationship("User", back_populates="user_keywords")
    keyword = relationship("JobKeyword", back_populates="user_keywords")


# =========================
# Job ↔ Keyword
# =========================

class JobKeywordMapping(Base):
    __tablename__ = "job_keyword_mapping"

    job_id = Column(
        String(255), ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True
    )
    keyword_id = Column(
        Integer, ForeignKey("job_keywords.keyword_id", ondelete="CASCADE"), primary_key=True
    )

    job = relationship("Job", back_populates="keyword_mappings")
    keyword = relationship("JobKeyword", back_populates="job_mappings")


# =========================
# Job User Status
# =========================

class JobUserStatus(Base):
    __tablename__ = "job_user_status"

    job_id = Column(
        String(255), ForeignKey("jobs.job_id", ondelete="CASCADE"), primary_key=True
    )
    user_id = Column(
        Integer, ForeignKey("users.user_id", ondelete="CASCADE"), primary_key=True
    )
    status = Column(VARCHAR(50), nullable=False)  
    # applied | not_applied | not_appropriate
    reason = Column(Text, nullable=True)
    updated_at = Column(
        TIMESTAMP,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp()
    )

    job = relationship("Job", back_populates="user_statuses")
    user = relationship("User", back_populates="job_statuses")


# =========================
# Recipient
# =========================

class Recipient(Base):
    __tablename__ = "recipients"

    recipient_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer, ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False, index=True
    )
    email = Column(String(255), nullable=False)
    name = Column(String(255), nullable=True)
    keyword_ids = Column(Text, nullable=True)  # JSON list as string
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    deleted_at = Column(TIMESTAMP, nullable=True)

    user = relationship("User", back_populates="recipients")
    notifications = relationship(
        "RecipientJobNotification",
        back_populates="recipient",
        passive_deletes=True
    )


# =========================
# Recipient Job Notification
# =========================

class RecipientJobNotification(Base):
    __tablename__ = "recipient_job_notifications"

    notification_id = Column(Integer, primary_key=True, index=True)
    recipient_id = Column(
        Integer, ForeignKey("recipients.recipient_id", ondelete="CASCADE"),
        nullable=False, index=True
    )
    job_id = Column(
        String(255), ForeignKey("jobs.job_id", ondelete="CASCADE"),
        nullable=False, index=True
    )
    status = Column(VARCHAR(50), nullable=False, default="pending")
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
    notified_at = Column(TIMESTAMP, nullable=True)

    recipient = relationship("Recipient", back_populates="notifications")
    job = relationship("Job", back_populates="notifications")
