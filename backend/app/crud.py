from sqlalchemy.orm import Session
from fastapi import HTTPException

from app import models, schemas
from app.auth import hash_password


from sqlalchemy import func

def create_user(db: Session, user: schemas.UserRegister):

    # Check if email already exists
    existing_user = (
        db.query(models.User)
        .filter(func.lower(models.User.email) == user.email.lower())
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = models.User(
        full_name=user.full_name,
        email=user.email,
        password_hash=hash_password(user.password),
        phone=user.phone,
        role="citizen",
        department=None,
        reward_points=0,
        badge="Bronze"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

import uuid
import random
import string
from datetime import datetime, timezone

def generate_complaint_number():
    random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"CMP-{random_str}"

def create_notification(db: Session, user_id: uuid.UUID, title: str, message: str, complaint_id: uuid.UUID = None):
    new_notif = models.Notification(
        user_id=user_id,
        complaint_id=complaint_id,
        title=title,
        message=message,
        is_read=False,
        created_at=datetime.now(timezone.utc)
    )
    db.add(new_notif)
    # Note: caller is responsible for db.commit() if this is part of a transaction

def create_complaint(db: Session, complaint: schemas.ComplaintCreate, user_id: uuid.UUID):
    new_complaint = models.Complaint(
        complaint_number=generate_complaint_number(),
        citizen_id=user_id,
        issue_type=complaint.issue_type,
        title=complaint.title,
        description=complaint.description,
        city=complaint.city,
        address=complaint.address,
        latitude=complaint.latitude,
        longitude=complaint.longitude,
        priority=complaint.priority,
        status="Submitted",
        created_at=datetime.now(timezone.utc)
    )
    db.add(new_complaint)
    
    # Create notification
    create_notification(
        db, user_id, 
        title="Complaint Submitted", 
        message=f"Your complaint '{complaint.title}' has been successfully submitted.",
        complaint_id=new_complaint.id
    )
    
    db.commit()
    db.refresh(new_complaint)
    return new_complaint

def get_complaints(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Complaint).offset(skip).limit(limit).all()

def get_my_complaints(db: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100):
    return db.query(models.Complaint).filter(models.Complaint.citizen_id == user_id).offset(skip).limit(limit).all()

def get_complaint(db: Session, complaint_id: uuid.UUID):
    return db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()

def update_complaint(db: Session, complaint_id: uuid.UUID, complaint_update: schemas.ComplaintUpdate, user_id: uuid.UUID):
    db_complaint = get_complaint(db, complaint_id)
    if not db_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if db_complaint.citizen_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this complaint")
    
    update_data = complaint_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_complaint, key, value)
    
    db_complaint.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_complaint)
    return db_complaint

def delete_complaint(db: Session, complaint_id: uuid.UUID, user_id: uuid.UUID):
    db_complaint = get_complaint(db, complaint_id)
    if not db_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if db_complaint.citizen_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this complaint")
    
    db.delete(db_complaint)
    db.commit()
    return {"message": "Complaint deleted successfully"}

def create_complaint_image(db: Session, complaint_id: uuid.UUID, image_url: str):
    new_image = models.ComplaintImage(
        complaint_id=complaint_id,
        image_url=image_url,
        uploaded_at=datetime.now(timezone.utc)
    )
    db.add(new_image)
    db.commit()
    db.refresh(new_image)
    return new_image

def get_complaint_image(db: Session, image_id: uuid.UUID):
    return db.query(models.ComplaintImage).filter(models.ComplaintImage.id == image_id).first()

def get_complaint_images(db: Session, complaint_id: uuid.UUID):
    return db.query(models.ComplaintImage).filter(models.ComplaintImage.complaint_id == complaint_id).all()

def delete_complaint_image(db: Session, image_id: uuid.UUID):
    db_image = get_complaint_image(db, image_id)
    if db_image:
        db.delete(db_image)
        db.commit()
    return True

VALID_TRANSITIONS = {
    "Submitted": ["Verified", "Rejected"],
    "Verified": ["Assigned"],
    "Assigned": ["In Progress"],
    "In Progress": ["Resolved"],
    "Resolved": [],
    "Rejected": []
}

def update_complaint_status(db: Session, complaint_id: uuid.UUID, new_status: str, user: models.User):
    # Only Admin or Officer can update status
    if user.role not in ["admin", "officer"]:
        raise HTTPException(status_code=403, detail="Not authorized to update complaint status")

    db_complaint = get_complaint(db, complaint_id)
    if not db_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    old_status = db_complaint.status
    
    if new_status not in VALID_TRANSITIONS.get(old_status, []):
        raise HTTPException(status_code=400, detail=f"Invalid transition from {old_status} to {new_status}")
        
    # Update status
    db_complaint.status = new_status
    db_complaint.updated_at = datetime.now(timezone.utc)
    
    # Insert history
    history_entry = models.ComplaintStatusHistory(
        complaint_id=complaint_id,
        old_status=old_status,
        new_status=new_status,
        changed_by=user.id,
        changed_at=datetime.now(timezone.utc)
    )
    db.add(history_entry)
    
    # Generate notification for status change
    notif_title = f"Complaint {new_status}"
    if new_status == "Resolved":
        notif_msg = f"Your complaint '{db_complaint.title}' has been resolved!"
        award_points(db, db_complaint.citizen_id, 50, f"Complaint {db_complaint.id} Resolved")
    elif new_status == "Verified":
        notif_msg = f"The status of your complaint '{db_complaint.title}' changed to {new_status}."
        award_points(db, db_complaint.citizen_id, 20, f"Complaint {db_complaint.id} Verified")
    elif new_status == "Assigned":
        notif_msg = f"Your complaint '{db_complaint.title}' has been assigned to an officer."
    else:
        notif_msg = f"The status of your complaint '{db_complaint.title}' changed to {new_status}."
        
    create_notification(db, db_complaint.citizen_id, title=notif_title, message=notif_msg, complaint_id=db_complaint.id)
    
    db.commit()
    db.refresh(db_complaint)
    return db_complaint

def get_complaint_history(db: Session, complaint_id: uuid.UUID):
    db_complaint = get_complaint(db, complaint_id)
    if not db_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    return db.query(models.ComplaintStatusHistory)\
             .filter(models.ComplaintStatusHistory.complaint_id == complaint_id)\
             .order_by(models.ComplaintStatusHistory.changed_at.desc())\
             .all()

def get_admin_dashboard(db: Session):
    total_users = db.query(models.User).count()
    total_complaints = db.query(models.Complaint).count()
    pending = db.query(models.Complaint).filter(models.Complaint.status == "Submitted").count()
    verified = db.query(models.Complaint).filter(models.Complaint.status == "Verified").count()
    assigned = db.query(models.Complaint).filter(models.Complaint.status == "Assigned").count()
    in_progress = db.query(models.Complaint).filter(models.Complaint.status == "In Progress").count()
    resolved = db.query(models.Complaint).filter(models.Complaint.status == "Resolved").count()
    rejected = db.query(models.Complaint).filter(models.Complaint.status == "Rejected").count()
    
    return {
        "total_users": total_users,
        "total_complaints": total_complaints,
        "pending_complaints": pending,
        "verified_complaints": verified,
        "assigned_complaints": assigned,
        "in_progress_complaints": in_progress,
        "resolved_complaints": resolved,
        "rejected_complaints": rejected
    }

def get_all_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()

def block_user(db: Session, user_id: uuid.UUID):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = "blocked"
    db.commit()
    db.refresh(user)
    return user

def unblock_user(db: Session, user_id: uuid.UUID):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # Defaulting back to citizen
    user.role = "citizen"
    db.commit()
    db.refresh(user)
    return user

def get_notifications(db: Session, user_id: uuid.UUID):
    # Unread first, then newest first
    return db.query(models.Notification)\
             .filter(models.Notification.user_id == user_id)\
             .order_by(models.Notification.is_read.asc(), models.Notification.created_at.desc())\
             .all()

def get_unread_notification_count(db: Session, user_id: uuid.UUID):
    return db.query(models.Notification)\
             .filter(models.Notification.user_id == user_id, models.Notification.is_read == False)\
             .count()

def mark_notification_read(db: Session, notification_id: uuid.UUID, user_id: uuid.UUID):
    notif = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    if notif.user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to access this notification")
        
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif

def mark_all_notifications_read(db: Session, user_id: uuid.UUID):
    notifs = db.query(models.Notification).filter(models.Notification.user_id == user_id, models.Notification.is_read == False).all()
    for n in notifs:
        n.is_read = True
    db.commit()
    return {"message": f"Marked {len(notifs)} notifications as read."}

def delete_notification(db: Session, notification_id: uuid.UUID, user_id: uuid.UUID):
    notif = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    if notif.user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this notification")
        
    db.delete(notif)
    db.commit()
    return {"message": "Notification deleted successfully"}

def recalculate_badge(points: int):
    if points < 100:
        return "Bronze"
    elif points < 250:
        return "Silver"
    elif points < 500:
        return "Gold"
    else:
        return "Platinum"

def award_points(db: Session, user_id: uuid.UUID, points: int, reason: str):
    # Prevent duplicate rewards
    existing = db.query(models.Reward).filter(
        models.Reward.user_id == user_id,
        models.Reward.reason == reason
    ).first()
    
    if existing:
        return None # Already awarded
        
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None
        
    old_badge = user.badge
    user.reward_points = (user.reward_points or 0) + points
    new_badge = recalculate_badge(user.reward_points)
    
    user.badge = new_badge
    
    reward_entry = models.Reward(
        user_id=user_id,
        points=points,
        reason=reason,
        badge=new_badge,
        earned_at=datetime.now(timezone.utc)
    )
    db.add(reward_entry)
    
    # Notifications
    create_notification(db, user_id, title="Points Earned!", message=f"You earned {points} reward points for: {reason}")
    if old_badge != new_badge:
        create_notification(db, user_id, title="Badge Upgraded!", message=f"Congratulations! Your badge has been upgraded to {new_badge}.")
        
    db.commit()
    return reward_entry

def get_user_rewards(db: Session, user_id: uuid.UUID):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    history = db.query(models.Reward)\
                .filter(models.Reward.user_id == user_id)\
                .order_by(models.Reward.earned_at.desc())\
                .all()
                
    return {
        "total_points": user.reward_points or 0,
        "current_badge": user.badge or "Bronze",
        "history": history
    }