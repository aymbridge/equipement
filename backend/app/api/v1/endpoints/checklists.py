"""
Checklist endpoints
"""
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.checklist import Checklist

router = APIRouter()


@router.get("")
async def list_checklists(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all checklists"""
    checklists = db.query(Checklist).filter(Checklist.is_template == True).all()
    return checklists


@router.get("/{checklist_id}")
async def get_checklist(
    checklist_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get checklist by ID"""
    checklist = db.query(Checklist).filter(Checklist.id == checklist_id).first()
    if not checklist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Checklist not found"
        )
    return checklist


