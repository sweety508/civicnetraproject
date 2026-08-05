import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import crud, schemas, models
from app.auth import get_current_user

router = APIRouter(prefix="/admin", tags=["Admin"])

def get_admin_user(current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@router.get("/dashboard", response_model=schemas.AdminDashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    return crud.get_admin_dashboard(db)

@router.get("/complaints", response_model=List[schemas.ComplaintResponse])
def get_complaints(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    return crud.get_complaints(db=db, skip=skip, limit=limit)

@router.get("/users", response_model=List[schemas.UserResponse])
def get_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    return crud.get_all_users(db=db, skip=skip, limit=limit)

@router.patch("/complaints/{complaint_id}/assign", response_model=schemas.ComplaintResponse)
def assign_complaint(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    # This uses update_complaint_status under the hood to change to 'Assigned'
    # Wait, update_complaint_status requires transition from 'Verified'. 
    # The requirement is just to patch /assign. I'll invoke update_complaint_status.
    return crud.update_complaint_status(db=db, complaint_id=complaint_id, new_status="Assigned", user=admin_user)

@router.patch("/users/{user_id}/block", response_model=schemas.UserResponse)
def block_user(
    user_id: uuid.UUID,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    return crud.block_user(db=db, user_id=user_id)

@router.patch("/users/{user_id}/unblock", response_model=schemas.UserResponse)
def unblock_user(
    user_id: uuid.UUID,
    db: Session = Depends(get_db),
    admin_user: models.User = Depends(get_admin_user)
):
    return crud.unblock_user(db=db, user_id=user_id)
