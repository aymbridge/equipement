"""
Equipment and related models
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey, JSON, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class EquipmentStatus(str, enum.Enum):
    """Equipment status enumeration"""
    RENTAL = "RENTAL"
    IN_USE = "IN_USE"
    AWAITING_INSPECTION = "AWAITING_INSPECTION"
    AVAILABLE = "AVAILABLE"
    OUT_OF_SERVICE = "OUT_OF_SERVICE"
    IN_MAINTENANCE = "IN_MAINTENANCE"


class Category(Base):
    """Equipment category"""
    __tablename__ = "categories"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="category")
    
    def __repr__(self) -> str:
        return f"<Category {self.name}>"


class Family(Base):
    """Equipment family"""
    __tablename__ = "families"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False)
    custom_code = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="family")
    
    def __repr__(self) -> str:
        return f"<Family {self.name}>"


class Equipment(Base):
    """Main equipment/asset model"""
    __tablename__ = "equipment"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    
    # Status and identification
    status = Column(Enum(EquipmentStatus), default=EquipmentStatus.AVAILABLE, nullable=False, index=True)
    external_code = Column(String, nullable=True, index=True)
    internal_code = Column(String, nullable=True, unique=True, index=True)
    qr_code = Column(String, nullable=True)  # Path to QR code image
    
    # Custom fields
    custom_fields = Column(JSON, nullable=True)
    
    # Hierarchy (for assemblies)
    parent_equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=True)
    
    # Categories
    category_id = Column(UUID(as_uuid=True), ForeignKey("categories.id"), nullable=True)
    family_id = Column(UUID(as_uuid=True), ForeignKey("families.id"), nullable=True)
    
    # User tracking
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    category = relationship("Category", back_populates="equipment")
    family = relationship("Family", back_populates="equipment")
    creator = relationship("User", back_populates="created_equipment", foreign_keys=[created_by])
    
    technical_sheet = relationship("TechnicalSheet", back_populates="equipment", uselist=False, cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="equipment", cascade="all, delete-orphan")
    assignments = relationship("EquipmentAssignment", back_populates="equipment", cascade="all, delete-orphan")
    locations = relationship("EquipmentLocation", back_populates="equipment", cascade="all, delete-orphan")
    maintenance_tasks = relationship("MaintenanceTask", back_populates="equipment", cascade="all, delete-orphan")
    
    # Self-referential for hierarchy
    parent_equipment = relationship("Equipment", remote_side=[id], backref="sub_equipment")
    
    def __repr__(self) -> str:
        return f"<Equipment {self.name}>"


class TechnicalSheet(Base):
    """Technical specifications for equipment"""
    __tablename__ = "technical_sheets"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, unique=True)
    
    # Technical details
    specifications = Column(JSON, nullable=True)
    manufacturer = Column(String, nullable=True)
    model = Column(String, nullable=True)
    serial_number = Column(String, nullable=True, index=True)
    
    # Purchase and warranty
    purchase_date = Column(Date, nullable=True)
    warranty_expiry = Column(Date, nullable=True)
    purchase_price = Column(String, nullable=True)  # Store as string to handle currency
    
    # Additional info
    notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="technical_sheet")
    
    def __repr__(self) -> str:
        return f"<TechnicalSheet for Equipment {self.equipment_id}>"


class EquipmentDependency(Base):
    """Equipment dependency relationship (parent-child tree structure)"""
    __tablename__ = "equipment_dependencies"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    parent_equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, index=True)
    child_equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, index=True)
    
    # Dependency metadata
    dependency_type = Column(String, nullable=True)  # e.g., "requires", "part of", "uses"
    quantity = Column(String, nullable=True)  # Stored as string to handle flexible formats
    notes = Column(Text, nullable=True)
    
    # User tracking
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    parent = relationship("Equipment", foreign_keys=[parent_equipment_id], backref="child_dependencies")
    child = relationship("Equipment", foreign_keys=[child_equipment_id], backref="parent_dependencies")
    creator = relationship("User", foreign_keys=[created_by])
    
    def __repr__(self) -> str:
        return f"<EquipmentDependency parent={self.parent_equipment_id} child={self.child_equipment_id}>"


