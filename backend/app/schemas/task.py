"""
Task schemas for API validation
"""
from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field

from app.models.maintenance import TaskType, TaskPriority, TaskStatus


class MaintenanceTaskBase(BaseModel):
    """Base task schema"""
    equipment_id: UUID
    task_type: TaskType
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    assigned_to: Optional[UUID] = None
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: Optional[datetime] = None
    is_recurring: bool = False
    recurrence_pattern: Optional[str] = None


class MaintenanceTaskCreate(MaintenanceTaskBase):
    """Schema for creating a task"""
    pass


class MaintenanceTaskUpdate(BaseModel):
    """Schema for updating a task"""
    task_type: Optional[TaskType] = None
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    assigned_to: Optional[UUID] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    due_date: Optional[datetime] = None
    is_recurring: Optional[bool] = None
    recurrence_pattern: Optional[str] = None


class MaintenanceTaskResponse(MaintenanceTaskBase):
    """Schema for task response"""
    id: UUID
    status: TaskStatus
    completed_at: Optional[datetime] = None
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class MaintenanceTaskListResponse(BaseModel):
    """Schema for paginated task list"""
    items: list[MaintenanceTaskResponse]
    total: int
    page: int
    page_size: int
    pages: int


