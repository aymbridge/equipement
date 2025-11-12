"""
Document schemas for API validation
"""
from datetime import datetime, date
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field

from app.models.document import DocumentType


class DocumentBase(BaseModel):
    """Base document schema"""
    document_type: DocumentType
    description: Optional[str] = None
    is_sensitive: bool = False
    validity_date: Optional[date] = None
    tags: Optional[str] = None


class DocumentCreate(DocumentBase):
    """Schema for creating a document (used with file upload)"""
    pass


class DocumentUpdate(BaseModel):
    """Schema for updating document metadata"""
    document_type: Optional[DocumentType] = None
    description: Optional[str] = None
    is_sensitive: Optional[bool] = None
    validity_date: Optional[date] = None
    tags: Optional[str] = None


class DocumentResponse(DocumentBase):
    """Schema for document response"""
    id: UUID
    equipment_id: UUID
    file_name: str
    file_url: str
    file_type: str
    file_size: int
    version: int
    uploaded_by: Optional[UUID] = None
    uploaded_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    """Schema for list of documents"""
    items: list[DocumentResponse]
    total: int


