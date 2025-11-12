"""
Attachment and signature models
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class AttachmentType(str, enum.Enum):
    """Attachment type enumeration"""
    PHOTO = "PHOTO"
    SIGNATURE = "SIGNATURE"
    DOCUMENT = "DOCUMENT"


class SignatureType(str, enum.Enum):
    """Signature type enumeration"""
    OPERATOR = "OPERATOR"
    SUPERVISOR = "SUPERVISOR"
    CLIENT = "CLIENT"


class Attachment(Base):
    """File attachment for tasks"""
    __tablename__ = "attachments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    
    # Attachment details
    attachment_type = Column(Enum(AttachmentType), nullable=False)
    file_url = Column(String, nullable=False)
    file_name = Column(String, nullable=False)
    file_type = Column(String, nullable=True)  # MIME type
    
    # Annotations
    has_annotations = Column(Boolean, default=False, nullable=False)
    annotations_data = Column(JSON, nullable=True)
    
    # Related entities (flexible - can attach to task or checklist response)
    task_id = Column(UUID(as_uuid=True), ForeignKey("maintenance_tasks.id"), nullable=True, index=True)
    checklist_response_id = Column(UUID(as_uuid=True), ForeignKey("checklist_responses.id"), nullable=True, index=True)
    
    # Tracking
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    task = relationship("MaintenanceTask", back_populates="attachments")
    checklist_response = relationship("ChecklistResponse")
    uploader = relationship("User")
    
    def __repr__(self) -> str:
        return f"<Attachment {self.file_name}>"


class Signature(Base):
    """Electronic signature for tasks"""
    __tablename__ = "signatures"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    task_id = Column(UUID(as_uuid=True), ForeignKey("maintenance_tasks.id"), nullable=False, index=True)
    
    # Signature details
    signature_type = Column(Enum(SignatureType), nullable=False)
    signature_image_url = Column(String, nullable=False)
    
    # Signer information
    signer_name = Column(String, nullable=False)
    signer_role = Column(String, nullable=True)
    signer_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Timestamp
    signed_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    task = relationship("MaintenanceTask", back_populates="signatures")
    signer = relationship("User")
    
    def __repr__(self) -> str:
        return f"<Signature {self.signature_type} by {self.signer_name}>"


