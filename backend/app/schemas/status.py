"""
Status definition schemas for API validation
"""
from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field


class StatusDefinitionBase(BaseModel):
    """Base status definition schema"""
    status_key: str = Field(..., min_length=1, max_length=50, pattern="^[A-Z_]+$")
    label: str = Field(..., min_length=1, max_length=100)
    color: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    is_active: bool = True
    order_index: Optional[int] = None


class StatusDefinitionCreate(StatusDefinitionBase):
    """Schema for creating a status definition"""
    pass


class StatusDefinitionUpdate(BaseModel):
    """Schema for updating a status definition"""
    label: Optional[str] = Field(None, min_length=1, max_length=100)
    color: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    is_active: Optional[bool] = None
    order_index: Optional[int] = None


class StatusDefinitionResponse(StatusDefinitionBase):
    """Schema for status definition response"""
    id: UUID
    is_system: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

