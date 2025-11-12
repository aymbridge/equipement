"""
Equipment assignment model
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class AssignmentType(str, enum.Enum):
    """Assignment type enumeration"""
    PROJECT = "PROJECT"
    ORDER = "ORDER"
    PRODUCT = "PRODUCT"
    USER = "USER"
    SITE = "SITE"


class EquipmentAssignment(Base):
    """Equipment assignment to projects, users, sites, etc."""
    __tablename__ = "equipment_assignments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, index=True)
    
    # Assignment details
    assignment_type = Column(Enum(AssignmentType), nullable=False)
    assignment_id = Column(String, nullable=False)  # ID of the assigned entity (flexible string)
    assignment_name = Column(String, nullable=True)  # Name for display purposes
    
    # Tracking
    assigned_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    assigned_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    returned_at = Column(DateTime, nullable=True)
    
    # Additional info
    notes = Column(Text, nullable=True)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="assignments")
    assigner = relationship("User")
    
    def __repr__(self) -> str:
        return f"<EquipmentAssignment {self.assignment_type}: {self.assignment_name}>"


