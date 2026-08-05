import os
import uuid
import shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app import crud, schemas, models
from app.auth import get_current_user

router = APIRouter(prefix="/complaints", tags=["Complaint Images"])

UPLOAD_DIR = "static/images/complaints"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/{complaint_id}/images", response_model=schemas.ComplaintImageResponse, status_code=201)
def upload_complaint_image(
    complaint_id: uuid.UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify the complaint belongs to the user
    complaint = crud.get_complaint(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if complaint.citizen_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to add images to this complaint")
    
    # Save file
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    image_url = f"/static/images/complaints/{unique_filename}"
    
    return crud.create_complaint_image(db=db, complaint_id=complaint_id, image_url=image_url)

@router.get("/{complaint_id}/images", response_model=List[schemas.ComplaintImageResponse])
def get_complaint_images_list(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    complaint = crud.get_complaint(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    return crud.get_complaint_images(db, complaint_id)

@router.delete("/images/{image_id}")
def delete_complaint_image(
    image_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Find the image and the associated complaint to verify ownership
    image = crud.get_complaint_image(db, image_id)
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
        
    complaint = crud.get_complaint(db, image.complaint_id)
    if not complaint or complaint.citizen_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this image")
        
    # Remove file from disk
    file_path = image.image_url.lstrip("/")  # removes leading slash for relative path resolution
    if os.path.exists(file_path):
        os.remove(file_path)
        
    crud.delete_complaint_image(db=db, image_id=image_id)
    return {"message": "Image deleted successfully"}
