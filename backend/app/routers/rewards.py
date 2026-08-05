from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas, models
from app.auth import get_current_user
from typing import List

router = APIRouter(prefix="/rewards", tags=["Rewards"])

@router.get("/me", response_model=schemas.UserRewardsResponse)
def get_my_rewards(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.get_user_rewards(db=db, user_id=current_user.id)

@router.get("/history", response_model=List[schemas.RewardResponse])
def get_reward_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # crud.get_user_rewards already returns history newest-first
    return crud.get_user_rewards(db=db, user_id=current_user.id)["history"]
