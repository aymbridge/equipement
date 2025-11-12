"""
Equipment location model
"""
import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Float
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class LocationType(str, enum.Enum):
    """Location type enumeration"""
    SITE = "SITE"
    FACTORY = "FACTORY"
    FIELD = "FIELD"
    WAREHOUSE = "WAREHOUSE"
    IN_TRANSIT = "IN_TRANSIT"


class EquipmentLocation(Base):
    """Equipment location tracking"""
    __tablename__ = "equipment_locations"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    equipment_id = Column(UUID(as_uuid=True), ForeignKey("equipment.id"), nullable=False, index=True)
    
    # Location details
    location_type = Column(Enum(LocationType), nullable=False)
    location_name = Column(String, nullable=False)
    location_address = Column(String, nullable=True)
    
    # GPS coordinates (optional)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # Tracking
    set_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    set_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    equipment = relationship("Equipment", back_populates="locations")
    setter = relationship("User")
    
    def __repr__(self) -> str:
        return f"<EquipmentLocation {self.location_name}>"


