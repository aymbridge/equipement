"""
Intervention report model
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class ReportType(str, enum.Enum):
    """Report type enumeration"""
    MAINTENANCE = "MAINTENANCE"
    INSPECTION = "INSPECTION"
    REPAIR = "REPAIR"


class ReportStatus(str, enum.Enum):
    """Report status enumeration"""
    DRAFT = "DRAFT"
    FINALIZED = "FINALIZED"
    SHARED = "SHARED"


class InterventionReport(Base):
    """Intervention/maintenance report"""
    __tablename__ = "intervention_reports"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    task_id = Column(UUID(as_uuid=True), ForeignKey("maintenance_tasks.id"), nullable=False, index=True)
    
    # Report details
    report_type = Column(Enum(ReportType), nullable=False)
    pdf_url = Column(String, nullable=True)
    
    # Status
    status = Column(Enum(ReportStatus), default=ReportStatus.DRAFT, nullable=False)
    
    # Sharing
    shared_with = Column(JSON, nullable=True)  # Array of emails/user IDs
    
    # Tracking
    generated_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    generated_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    finalized_at = Column(DateTime, nullable=True)
    
    # Relationships
    task = relationship("MaintenanceTask", back_populates="reports")
    generator = relationship("User")
    
    def __repr__(self) -> str:
        return f"<InterventionReport {self.id}>"


