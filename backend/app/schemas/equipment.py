"""
Equipment schemas for API validation
"""
from datetime import datetime, date
from typing import Optional, Dict, Any, List
from uuid import UUID
from pydantic import BaseModel, Field

from app.models.equipment import EquipmentStatus


# Category schemas
class CategoryBase(BaseModel):
    """Base category schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    """Schema for creating a category"""
    pass


class CategoryUpdate(BaseModel):
    """Schema for updating a category"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None


class CategoryResponse(CategoryBase):
    """Schema for category response"""
    id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True


# Family schemas
class FamilyBase(BaseModel):
    """Base family schema"""
    name: str = Field(..., min_length=1, max_length=200)
    custom_code: Optional[str] = None
    description: Optional[str] = None


class FamilyCreate(FamilyBase):
    """Schema for creating a family"""
    pass


class FamilyUpdate(BaseModel):
    """Schema for updating a family"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    custom_code: Optional[str] = None
    description: Optional[str] = None


class FamilyResponse(FamilyBase):
    """Schema for family response"""
    id: UUID
    created_at: datetime
    
    class Config:
        from_attributes = True


# Technical Sheet schemas
class TechnicalSheetBase(BaseModel):
    """Base technical sheet schema"""
    specifications: Optional[Dict[str, Any]] = None
    manufacturer: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    purchase_price: Optional[str] = None
    notes: Optional[str] = None


class TechnicalSheetCreate(TechnicalSheetBase):
    """Schema for creating a technical sheet"""
    pass


class TechnicalSheetUpdate(TechnicalSheetBase):
    """Schema for updating a technical sheet"""
    pass


class TechnicalSheetResponse(TechnicalSheetBase):
    """Schema for technical sheet response"""
    id: UUID
    equipment_id: UUID
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


# Equipment schemas
class EquipmentBase(BaseModel):
    """Base equipment schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    status: EquipmentStatus = EquipmentStatus.AVAILABLE
    external_code: Optional[str] = None
    internal_code: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None
    parent_equipment_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    family_id: Optional[UUID] = None


class EquipmentCreate(EquipmentBase):
    """Schema for creating equipment"""
    pass


class EquipmentUpdate(BaseModel):
    """Schema for updating equipment"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[EquipmentStatus] = None
    external_code: Optional[str] = None
    internal_code: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None
    parent_equipment_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    family_id: Optional[UUID] = None


class EquipmentResponse(EquipmentBase):
    """Schema for equipment response"""
    id: UUID
    qr_code: Optional[str] = None
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    
    # Related data (optional)
    category: Optional[CategoryResponse] = None
    family: Optional[FamilyResponse] = None
    technical_sheet: Optional[TechnicalSheetResponse] = None
    
    class Config:
        from_attributes = True


class EquipmentListResponse(BaseModel):
    """Schema for paginated equipment list"""
    items: List[EquipmentResponse]
    total: int
    page: int
    page_size: int
    pages: int


# Equipment Dependency schemas
class EquipmentDependencyBase(BaseModel):
    """Base equipment dependency schema"""
    parent_equipment_id: UUID
    child_equipment_id: UUID
    dependency_type: Optional[str] = None
    quantity: Optional[str] = None
    notes: Optional[str] = None


class EquipmentDependencyCreate(BaseModel):
    """Schema for creating an equipment dependency"""
    child_equipment_id: UUID
    dependency_type: Optional[str] = None
    quantity: Optional[str] = None
    notes: Optional[str] = None


class EquipmentDependencyUpdate(BaseModel):
    """Schema for updating an equipment dependency"""
    dependency_type: Optional[str] = None
    quantity: Optional[str] = None
    notes: Optional[str] = None


class EquipmentSummary(BaseModel):
    """Brief equipment info for dependency responses"""
    id: UUID
    name: str
    internal_code: Optional[str] = None
    external_code: Optional[str] = None
    status: EquipmentStatus
    
    class Config:
        from_attributes = True


class EquipmentDependencyResponse(BaseModel):
    """Schema for equipment dependency response"""
    id: UUID
    parent_equipment_id: UUID
    child_equipment_id: UUID
    dependency_type: Optional[str] = None
    quantity: Optional[str] = None
    notes: Optional[str] = None
    created_by: Optional[UUID] = None
    created_at: datetime
    
    # Include equipment details
    parent: Optional[EquipmentSummary] = None
    child: Optional[EquipmentSummary] = None
    
    class Config:
        from_attributes = True


class EquipmentDependenciesResponse(BaseModel):
    """Schema for listing equipment dependencies"""
    parents: List[EquipmentDependencyResponse]
    children: List[EquipmentDependencyResponse]


