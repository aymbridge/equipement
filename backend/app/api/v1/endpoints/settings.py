"""
Settings endpoints (admin only)
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.user import User
from app.models.status_definition import StatusDefinition
from app.schemas.status import (
    StatusDefinitionCreate,
    StatusDefinitionUpdate,
    StatusDefinitionResponse
)

router = APIRouter()


@router.get("/statuses", response_model=List[StatusDefinitionResponse])
async def list_status_definitions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all status definitions"""
    statuses = db.query(StatusDefinition).order_by(StatusDefinition.order_index).all()
    return statuses


@router.post("/statuses", response_model=StatusDefinitionResponse, status_code=status.HTTP_201_CREATED)
async def create_status_definition(
    status_data: StatusDefinitionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMINISTRATOR"]))
):
    """Create new status definition (admin only)"""
    # Check if status_key already exists
    existing = db.query(StatusDefinition).filter(
        StatusDefinition.status_key == status_data.status_key
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Status with key '{status_data.status_key}' already exists"
        )
    
    new_status = StatusDefinition(
        **status_data.model_dump(),
        is_system=False  # User-created statuses are not system statuses
    )
    
    db.add(new_status)
    db.commit()
    db.refresh(new_status)
    
    return new_status


@router.put("/statuses/{status_id}", response_model=StatusDefinitionResponse)
async def update_status_definition(
    status_id: UUID,
    status_data: StatusDefinitionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMINISTRATOR"]))
):
    """Update status definition (admin only)"""
    status_def = db.query(StatusDefinition).filter(StatusDefinition.id == status_id).first()
    
    if not status_def:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Status definition not found"
        )
    
    # Update fields
    for field, value in status_data.model_dump(exclude_unset=True).items():
        setattr(status_def, field, value)
    
    db.commit()
    db.refresh(status_def)
    return status_def


@router.delete("/statuses/{status_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_status_definition(
    status_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMINISTRATOR"]))
):
    """Delete status definition (admin only)"""
    status_def = db.query(StatusDefinition).filter(StatusDefinition.id == status_id).first()
    
    if not status_def:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Status definition not found"
        )
    
    if status_def.is_system:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete system status definitions"
        )
    
    db.delete(status_def)
    db.commit()
    return None

