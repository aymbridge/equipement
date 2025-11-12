"""
Checklist models for maintenance procedures
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey, Boolean, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class ChecklistType(str, enum.Enum):
    """Checklist type enumeration"""
    MAINTENANCE = "MAINTENANCE"
    INSPECTION = "INSPECTION"
    VALIDATION = "VALIDATION"
    QUALITY_CONTROL = "QUALITY_CONTROL"


class ItemType(str, enum.Enum):
    """Checklist item type enumeration"""
    YES_NO = "YES_NO"
    TEXT = "TEXT"
    NUMERIC = "NUMERIC"
    PHOTO = "PHOTO"
    SIGNATURE = "SIGNATURE"
    DATE = "DATE"
    TIME = "TIME"


class ChecklistStatus(str, enum.Enum):
    """Checklist completion status"""
    NOT_STARTED = "NOT_STARTED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"


class Checklist(Base):
    """Checklist template model"""
    __tablename__ = "checklists"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    # Classification
    checklist_type = Column(Enum(ChecklistType), nullable=False)
    is_template = Column(Boolean, default=True, nullable=False)
    
    # Tracking
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    creator = relationship("User")
    items = relationship("ChecklistItem", back_populates="checklist", cascade="all, delete-orphan", order_by="ChecklistItem.ordering")
    task_checklists = relationship("TaskChecklist", back_populates="checklist")
    
    def __repr__(self) -> str:
        return f"<Checklist {self.name}>"


class ChecklistItem(Base):
    """Individual checklist item/question"""
    __tablename__ = "checklist_items"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    checklist_id = Column(UUID(as_uuid=True), ForeignKey("checklists.id"), nullable=False, index=True)
    
    # Item details
    item_type = Column(Enum(ItemType), nullable=False)
    question = Column(Text, nullable=False)
    is_required = Column(Boolean, default=False, nullable=False)
    
    # Validation rules (JSON)
    validation_rules = Column(JSON, nullable=True)
    
    # Ordering
    ordering = Column(Integer, nullable=False, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    checklist = relationship("Checklist", back_populates="items")
    responses = relationship("ChecklistResponse", back_populates="checklist_item", cascade="all, delete-orphan")
    
    def __repr__(self) -> str:
        return f"<ChecklistItem {self.question[:50]}>"


class TaskChecklist(Base):
    """Link between tasks and checklists"""
    __tablename__ = "task_checklists"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    task_id = Column(UUID(as_uuid=True), ForeignKey("maintenance_tasks.id"), nullable=False, index=True)
    checklist_id = Column(UUID(as_uuid=True), ForeignKey("checklists.id"), nullable=False, index=True)
    
    # Status tracking
    status = Column(Enum(ChecklistStatus), default=ChecklistStatus.NOT_STARTED, nullable=False)
    
    # Timestamps
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    task = relationship("MaintenanceTask", back_populates="task_checklists")
    checklist = relationship("Checklist", back_populates="task_checklists")
    responses = relationship("ChecklistResponse", back_populates="task_checklist", cascade="all, delete-orphan")
    
    def __repr__(self) -> str:
        return f"<TaskChecklist {self.id}>"


class ChecklistResponse(Base):
    """User response to checklist item"""
    __tablename__ = "checklist_responses"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    task_checklist_id = Column(UUID(as_uuid=True), ForeignKey("task_checklists.id"), nullable=False, index=True)
    checklist_item_id = Column(UUID(as_uuid=True), ForeignKey("checklist_items.id"), nullable=False, index=True)
    
    # Response data
    response_value = Column(Text, nullable=True)
    response_file_url = Column(String, nullable=True)  # For photos/signatures
    
    # Tracking
    responded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    responded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    task_checklist = relationship("TaskChecklist", back_populates="responses")
    checklist_item = relationship("ChecklistItem", back_populates="responses")
    responder = relationship("User")
    
    def __repr__(self) -> str:
        return f"<ChecklistResponse {self.id}>"


