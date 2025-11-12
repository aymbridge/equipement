"""
Document model for file attachments
"""
import uuid
import enum
from datetime import datetime, date
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey, Boolean, Integer, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class DocumentType(str, enum.Enum):
    """Document type enumeration"""
    MANUAL = "MANUAL"
    CERTIFICATION = "CERTIFICATION"
    WARRANTY = "WARRANTY"
    PHOTO = "PHOTO"
    INSPECTION_REPORT = "INSPECTION_REPORT"
    OTHER = "OTHER"


class Document(Base):
    """Document/file attachment model"""
    __tablename__ = "documents"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, index=True)
    
    # File details
    document_type = Column(Enum(DocumentType), default=DocumentType.OTHER, nullable=False)
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=False)  # Path or S3 URL
    file_type = Column(String, nullable=False)  # MIME type
    file_size = Column(Integer, nullable=False)  # Size in bytes
    
    # Version control
    version = Column(Integer, default=1, nullable=False)
    
    # Security and validity
    is_sensitive = Column(Boolean, default=False, nullable=False)
    validity_date = Column(Date, nullable=True)
    
    # Metadata
    description = Column(Text, nullable=True)
    tags = Column(String, nullable=True)  # Comma-separated tags
    
    # User tracking
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="documents")
    uploader = relationship("User")
    
    def __repr__(self) -> str:
        return f"<Document {self.file_name}>"


