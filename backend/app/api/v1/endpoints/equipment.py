"""
Equipment management endpoints
"""
from typing import Optional, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import or_
import math
import qrcode
import io
import os
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.equipment import Equipment, TechnicalSheet, Category, Family, EquipmentDependency
from app.models.document import Document, DocumentType
from app.schemas.equipment import (
    EquipmentCreate, EquipmentUpdate, EquipmentResponse, EquipmentListResponse,
    TechnicalSheetCreate, TechnicalSheetUpdate, TechnicalSheetResponse,
    CategoryCreate, CategoryUpdate, CategoryResponse,
    FamilyCreate, FamilyUpdate, FamilyResponse,
    EquipmentDependencyCreate, EquipmentDependencyUpdate, EquipmentDependencyResponse,
    EquipmentDependenciesResponse
)
from app.schemas.document import DocumentResponse, DocumentListResponse, DocumentUpdate
from app.utils.file_handler import file_handler

router = APIRouter()


# Helper function for circular dependency detection
def check_circular_dependency(db: Session, parent_id: UUID, child_id: UUID) -> bool:
    """
    Check if adding parent_id -> child_id would create a circular dependency.
    Returns True if circular dependency would be created, False otherwise.
    """
    # Self-referencing check
    if parent_id == child_id:
        return True
    
    # BFS to check if parent_id is already a descendant of child_id
    visited = set()
    queue = [child_id]
    
    while queue:
        current = queue.pop(0)
        if current in visited:
            continue
        visited.add(current)
        
        # If we reach the parent while traversing children, it's circular
        if current == parent_id:
            return True
        
        # Get all children of current node
        children = db.query(EquipmentDependency).filter(
            EquipmentDependency.parent_equipment_id == current
        ).all()
        
        for dep in children:
            if dep.child_equipment_id not in visited:
                queue.append(dep.child_equipment_id)
    
    return False


# Category endpoints (must be before /{equipment_id} to avoid route conflicts)
@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new category"""
    new_category = Category(**category_data.model_dump())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category


@router.get("/categories", response_model=List[CategoryResponse])
async def list_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all categories"""
    categories = db.query(Category).all()
    return categories


@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: UUID,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update category"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    for field, value in category_data.model_dump(exclude_unset=True).items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete category"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Check if any equipment uses this category
    equipment_count = db.query(Equipment).filter(Equipment.category_id == category_id).count()
    if equipment_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete category. {equipment_count} equipment item(s) are using this category."
        )
    
    db.delete(category)
    db.commit()
    return None


# Family endpoints (must be before /{equipment_id} to avoid route conflicts)
@router.post("/families", response_model=FamilyResponse, status_code=status.HTTP_201_CREATED)
async def create_family(
    family_data: FamilyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new family"""
    new_family = Family(**family_data.model_dump())
    db.add(new_family)
    db.commit()
    db.refresh(new_family)
    return new_family


@router.get("/families", response_model=List[FamilyResponse])
async def list_families(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all families"""
    families = db.query(Family).all()
    return families


@router.put("/families/{family_id}", response_model=FamilyResponse)
async def update_family(
    family_id: UUID,
    family_data: FamilyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update family"""
    family = db.query(Family).filter(Family.id == family_id).first()
    if not family:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Family not found"
        )
    
    for field, value in family_data.model_dump(exclude_unset=True).items():
        setattr(family, field, value)
    
    db.commit()
    db.refresh(family)
    return family


@router.delete("/families/{family_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_family(
    family_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete family"""
    family = db.query(Family).filter(Family.id == family_id).first()
    if not family:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Family not found"
        )
    
    # Check if any equipment uses this family
    equipment_count = db.query(Equipment).filter(Equipment.family_id == family_id).count()
    if equipment_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete family. {equipment_count} equipment item(s) are using this family."
        )
    
    db.delete(family)
    db.commit()
    return None


# Document endpoints
@router.post("/{equipment_id}/documents", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    equipment_id: UUID,
    file: UploadFile = File(...),
    document_type: str = Form("OTHER"),
    description: Optional[str] = Form(None),
    is_sensitive: bool = Form(False),
    validity_date: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload a document to equipment"""
    # Check if equipment exists
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Save file
    try:
        file_path, file_url, file_size = await file_handler.save_file(file, f"equipment/{equipment_id}")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    # Get MIME type
    mime_type = file_handler.get_file_mime_type(file_path)
    
    # Parse validity date if provided
    validity_date_obj = None
    if validity_date:
        from datetime import datetime as dt
        try:
            validity_date_obj = dt.fromisoformat(validity_date).date()
        except ValueError:
            pass
    
    # Create document record
    new_document = Document(
        equipment_id=equipment_id,
        document_type=document_type,
        file_name=file.filename or "unnamed",
        file_url=file_url,
        file_type=mime_type,
        file_size=file_size,
        description=description,
        is_sensitive=is_sensitive,
        validity_date=validity_date_obj,
        tags=tags,
        uploaded_by=current_user.id,
        version=1
    )
    
    db.add(new_document)
    db.commit()
    db.refresh(new_document)
    
    return new_document


@router.get("/{equipment_id}/documents", response_model=DocumentListResponse)
async def list_documents(
    equipment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all documents for equipment"""
    # Check if equipment exists
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Get documents
    documents = db.query(Document).filter(Document.equipment_id == equipment_id).order_by(Document.uploaded_at.desc()).all()
    
    return {
        "items": documents,
        "total": len(documents)
    }


@router.get("/{equipment_id}/documents/{document_id}", response_model=DocumentResponse)
async def get_document(
    equipment_id: UUID,
    document_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get document by ID"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.equipment_id == equipment_id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    return document


@router.put("/{equipment_id}/documents/{document_id}", response_model=DocumentResponse)
async def update_document(
    equipment_id: UUID,
    document_id: UUID,
    document_data: DocumentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update document metadata"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.equipment_id == equipment_id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Update fields
    for field, value in document_data.model_dump(exclude_unset=True).items():
        setattr(document, field, value)
    
    db.commit()
    db.refresh(document)
    return document


@router.delete("/{equipment_id}/documents/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    equipment_id: UUID,
    document_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete document and its file"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.equipment_id == equipment_id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Delete physical file
    # Extract path from URL (e.g., /uploads/equipment/uuid/file.pdf -> ./uploads/equipment/uuid/file.pdf)
    if document.file_url.startswith("/uploads/"):
        file_path = os.path.join(settings.LOCAL_STORAGE_PATH, document.file_url.replace("/uploads/", ""))
        file_handler.delete_file(file_path)
    
    # Delete database record
    db.delete(document)
    db.commit()
    return None


# Equipment endpoints
@router.post("", response_model=EquipmentResponse, status_code=status.HTTP_201_CREATED)
async def create_equipment(
    equipment_data: EquipmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new equipment"""
    # Check if internal_code already exists (if provided)
    if equipment_data.internal_code:
        existing = db.query(Equipment).filter(
            Equipment.internal_code == equipment_data.internal_code
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Equipment with internal code '{equipment_data.internal_code}' already exists."
            )
    
    new_equipment = Equipment(
        **equipment_data.model_dump(),
        created_by=current_user.id
    )
    
    db.add(new_equipment)
    db.commit()
    db.refresh(new_equipment)
    
    # Generate QR code
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(str(new_equipment.id))
    qr.make(fit=True)
    
    # Save QR code
    qr_path = os.path.join(settings.LOCAL_STORAGE_PATH, f"qr_{new_equipment.id}.png")
    img = qr.make_image(fill_color="black", back_color="white")
    img.save(qr_path)
    
    new_equipment.qr_code = f"/uploads/qr_{new_equipment.id}.png"
    db.commit()
    db.refresh(new_equipment)
    
    return new_equipment


@router.get("", response_model=EquipmentListResponse)
async def list_equipment(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    category_id: Optional[UUID] = None,
    family_id: Optional[UUID] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List equipment with filters and pagination"""
    query = db.query(Equipment)
    
    # Apply filters
    if search:
        query = query.filter(
            or_(
                Equipment.name.ilike(f"%{search}%"),
                Equipment.description.ilike(f"%{search}%"),
                Equipment.external_code.ilike(f"%{search}%"),
                Equipment.internal_code.ilike(f"%{search}%")
            )
        )
    
    if status:
        query = query.filter(Equipment.status == status)
    
    if category_id:
        query = query.filter(Equipment.category_id == category_id)
    
    if family_id:
        query = query.filter(Equipment.family_id == family_id)
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": math.ceil(total / page_size)
    }


@router.get("/{equipment_id}", response_model=EquipmentResponse)
async def get_equipment(
    equipment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get equipment by ID"""
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    return equipment


@router.put("/{equipment_id}", response_model=EquipmentResponse)
async def update_equipment(
    equipment_id: UUID,
    equipment_data: EquipmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update equipment"""
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Check if internal_code already exists for another equipment (if being updated)
    update_data = equipment_data.model_dump(exclude_unset=True)
    if 'internal_code' in update_data and update_data['internal_code']:
        existing = db.query(Equipment).filter(
            Equipment.internal_code == update_data['internal_code'],
            Equipment.id != equipment_id
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Equipment with internal code '{update_data['internal_code']}' already exists."
            )
    
    # Update fields
    for field, value in update_data.items():
        setattr(equipment, field, value)
    
    db.commit()
    db.refresh(equipment)
    return equipment


@router.delete("/{equipment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_equipment(
    equipment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete equipment and all its dependencies"""
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Delete all equipment dependencies where this equipment is either parent or child
    db.query(EquipmentDependency).filter(
        (EquipmentDependency.parent_equipment_id == equipment_id) |
        (EquipmentDependency.child_equipment_id == equipment_id)
    ).delete(synchronize_session=False)
    
    # Now delete the equipment (cascade will handle documents, tasks, etc.)
    db.delete(equipment)
    db.commit()
    return None


# Technical sheet endpoints
@router.post("/{equipment_id}/technical-sheet", response_model=TechnicalSheetResponse, status_code=status.HTTP_201_CREATED)
async def create_technical_sheet(
    equipment_id: UUID,
    sheet_data: TechnicalSheetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create or update technical sheet for equipment"""
    # Check if equipment exists
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Check if technical sheet already exists
    existing_sheet = db.query(TechnicalSheet).filter(TechnicalSheet.equipment_id == equipment_id).first()
    if existing_sheet:
        # Update existing
        for field, value in sheet_data.model_dump(exclude_unset=True).items():
            setattr(existing_sheet, field, value)
        db.commit()
        db.refresh(existing_sheet)
        return existing_sheet
    
    # Create new
    new_sheet = TechnicalSheet(
        **sheet_data.model_dump(),
        equipment_id=equipment_id
    )
    db.add(new_sheet)
    db.commit()
    db.refresh(new_sheet)
    return new_sheet


# Equipment Dependency endpoints
@router.get("/{equipment_id}/dependencies", response_model=EquipmentDependenciesResponse)
async def get_equipment_dependencies(
    equipment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all dependencies (parents and children) for equipment"""
    # Check if equipment exists
    equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Equipment not found"
        )
    
    # Get parent dependencies (where this equipment is the child)
    parent_deps = db.query(EquipmentDependency).filter(
        EquipmentDependency.child_equipment_id == equipment_id
    ).all()
    
    # Get child dependencies (where this equipment is the parent)
    child_deps = db.query(EquipmentDependency).filter(
        EquipmentDependency.parent_equipment_id == equipment_id
    ).all()
    
    # Load equipment details for each dependency
    for dep in parent_deps:
        dep.parent = db.query(Equipment).filter(Equipment.id == dep.parent_equipment_id).first()
        dep.child = db.query(Equipment).filter(Equipment.id == dep.child_equipment_id).first()
    
    for dep in child_deps:
        dep.parent = db.query(Equipment).filter(Equipment.id == dep.parent_equipment_id).first()
        dep.child = db.query(Equipment).filter(Equipment.id == dep.child_equipment_id).first()
    
    return {
        "parents": parent_deps,
        "children": child_deps
    }


@router.post("/{equipment_id}/dependencies", response_model=EquipmentDependencyResponse, status_code=status.HTTP_201_CREATED)
async def add_equipment_dependency(
    equipment_id: UUID,
    dependency_data: EquipmentDependencyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a new dependency (child) to equipment"""
    # Check if parent equipment exists
    parent_equipment = db.query(Equipment).filter(Equipment.id == equipment_id).first()
    if not parent_equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Parent equipment not found"
        )
    
    # Check if child equipment exists
    child_equipment = db.query(Equipment).filter(Equipment.id == dependency_data.child_equipment_id).first()
    if not child_equipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Child equipment not found"
        )
    
    # Check for circular dependency
    if check_circular_dependency(db, equipment_id, dependency_data.child_equipment_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create dependency: would create a circular dependency"
        )
    
    # Check if dependency already exists
    existing = db.query(EquipmentDependency).filter(
        EquipmentDependency.parent_equipment_id == equipment_id,
        EquipmentDependency.child_equipment_id == dependency_data.child_equipment_id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dependency already exists"
        )
    
    # Create new dependency
    new_dependency = EquipmentDependency(
        parent_equipment_id=equipment_id,
        child_equipment_id=dependency_data.child_equipment_id,
        dependency_type=dependency_data.dependency_type,
        quantity=dependency_data.quantity,
        notes=dependency_data.notes,
        created_by=current_user.id
    )
    
    db.add(new_dependency)
    db.commit()
    db.refresh(new_dependency)
    
    # Load equipment details
    new_dependency.parent = parent_equipment
    new_dependency.child = child_equipment
    
    return new_dependency


@router.put("/{equipment_id}/dependencies/{dependency_id}", response_model=EquipmentDependencyResponse)
async def update_equipment_dependency(
    equipment_id: UUID,
    dependency_id: UUID,
    dependency_data: EquipmentDependencyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a dependency"""
    # Get the dependency
    dependency = db.query(EquipmentDependency).filter(
        EquipmentDependency.id == dependency_id
    ).first()
    
    if not dependency:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dependency not found"
        )
    
    # Verify it belongs to the equipment
    if dependency.parent_equipment_id != equipment_id and dependency.child_equipment_id != equipment_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dependency not found for this equipment"
        )
    
    # Update fields
    for field, value in dependency_data.model_dump(exclude_unset=True).items():
        setattr(dependency, field, value)
    
    db.commit()
    db.refresh(dependency)
    
    # Load equipment details
    dependency.parent = db.query(Equipment).filter(Equipment.id == dependency.parent_equipment_id).first()
    dependency.child = db.query(Equipment).filter(Equipment.id == dependency.child_equipment_id).first()
    
    return dependency


@router.delete("/{equipment_id}/dependencies/{dependency_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_equipment_dependency(
    equipment_id: UUID,
    dependency_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a dependency"""
    # Get the dependency
    dependency = db.query(EquipmentDependency).filter(
        EquipmentDependency.id == dependency_id
    ).first()
    
    if not dependency:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dependency not found"
        )
    
    # Verify it belongs to the equipment
    if dependency.parent_equipment_id != equipment_id and dependency.child_equipment_id != equipment_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dependency not found for this equipment"
        )
    
    db.delete(dependency)
    db.commit()
    return None


