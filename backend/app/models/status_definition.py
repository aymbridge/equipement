"""
Status definition model for customizable equipment status display
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class StatusDefinition(Base):
    """
    Customizable status definitions for equipment.
    Allows admins to configure status labels, colors, and manage available statuses.
    """
    __tablename__ = "status_definitions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    
    # Status key (matches EquipmentStatus enum value)
    status_key = Column(String, nullable=False, unique=True, index=True)
    
    # Display properties (customizable)
    label = Column(String, nullable=False)  # Display name (e.g., "Available")
    color = Column(String, nullable=False)  # Tailwind color class (e.g., "bg-green-500")
    description = Column(String, nullable=True)
    
    # Status properties
    is_active = Column(Boolean, default=True, nullable=False)  # Can be disabled
    is_system = Column(Boolean, default=False, nullable=False)  # System statuses can't be deleted
    order_index = Column(String, nullable=True)  # Display order
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self) -> str:
        return f"<StatusDefinition {self.status_key}: {self.label}>"

