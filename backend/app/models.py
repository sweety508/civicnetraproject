import uuid
from sqlalchemy import Column, String, Integer, DateTime, Text, Numeric, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    password_hash = Column(Text, nullable=False)
    phone = Column(String(15), nullable=True)
    role = Column(String(20), nullable=False)
    reward_points = Column(Integer, nullable=True)
    badge = Column(String(50), nullable=True)
    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)
    department = Column(String(100), nullable=True)

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    complaint_number = Column(String(20), nullable=False)
    citizen_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    issue_type = Column(String(100), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    address = Column(Text, nullable=True)
    latitude = Column(Numeric(10, 8), nullable=True)
    longitude = Column(Numeric(11, 8), nullable=True)
    priority = Column(String(20), nullable=False)
    status = Column(String(30), nullable=True)
    ai_confidence = Column(Numeric(5, 2), nullable=True)
    created_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, nullable=True)

class ComplaintImage(Base):
    __tablename__ = "complaint_images"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    complaint_id = Column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    image_url = Column(Text, nullable=False)
    uploaded_at = Column(DateTime, nullable=True)

class Reward(Base):
    __tablename__ = "rewards"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    points = Column(Integer, nullable=False)
    reason = Column(String(255), nullable=False)
    badge = Column(String(50), nullable=True)
    earned_at = Column(DateTime, nullable=True)

class ComplaintStatusHistory(Base):
    __tablename__ = "complaint_status_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    complaint_id = Column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    old_status = Column(String(30), nullable=True)
    new_status = Column(String(30), nullable=False)
    changed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    changed_at = Column(DateTime, nullable=True)

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    complaint_id = Column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, nullable=True)
    created_at = Column(DateTime, nullable=True)

class AdminSetting(Base):
    __tablename__ = "admin_settings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    admin_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    email_notifications = Column(Boolean, nullable=True)
    sms_notifications = Column(Boolean, nullable=True)
    auto_assign = Column(Boolean, nullable=True)
    updated_at = Column(DateTime, nullable=True)

class IssueCategory(Base):
    __tablename__ = "issue_categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    category_name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    department = Column(String(100), nullable=False)
    created_at = Column(DateTime, nullable=True)