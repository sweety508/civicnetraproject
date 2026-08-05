from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from decimal import Decimal

# --- User Schemas ---
class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None

class UserRegister(UserBase):
    password: str

class UserResponse(UserBase):
    id: UUID
    role: str
    reward_points: Optional[int] = None
    badge: Optional[str] = None
    department: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Complaint Schemas ---
class ComplaintBase(BaseModel):
    title: str
    description: Optional[str] = None
    issue_type: str
    city: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    priority: str

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    issue_type: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    priority: Optional[str] = None

class ComplaintResponse(ComplaintBase):
    id: UUID
    complaint_number: str
    citizen_id: UUID
    status: Optional[str] = None
    ai_confidence: Optional[Decimal] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Complaint Image Schemas ---
class ComplaintImageResponse(BaseModel):
    id: UUID
    complaint_id: UUID
    image_url: str
    uploaded_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Reward Schemas ---
class RewardResponse(BaseModel):
    id: UUID
    user_id: UUID
    points: int
    reason: str
    badge: Optional[str] = None
    earned_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserRewardsResponse(BaseModel):
    total_points: int
    current_badge: str
    history: List[RewardResponse]

class ComplaintStatusUpdate(BaseModel):
    new_status: str

# --- Complaint Status History Schemas ---
class ComplaintStatusHistoryResponse(BaseModel):
    id: UUID
    complaint_id: UUID
    old_status: Optional[str] = None
    new_status: str
    changed_by: UUID
    changed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Notification Schemas ---
class NotificationResponse(BaseModel):
    id: UUID
    user_id: UUID
    complaint_id: Optional[UUID] = None
    title: str
    message: str
    is_read: Optional[bool] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Admin Setting Schemas ---
class AdminDashboardResponse(BaseModel):
    total_users: int
    total_complaints: int
    pending_complaints: int
    verified_complaints: int
    assigned_complaints: int
    in_progress_complaints: int
    resolved_complaints: int
    rejected_complaints: int

class AdminSettingResponse(BaseModel):
    id: UUID
    admin_id: UUID
    email_notifications: Optional[bool] = None
    sms_notifications: Optional[bool] = None
    auto_assign: Optional[bool] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Issue Category Schemas ---
class IssueCategoryResponse(BaseModel):
    id: UUID
    category_name: str
    description: Optional[str] = None
    department: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True