"""
Maintenance task endpoints
"""
from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
import math
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.maintenance import MaintenanceTask, TaskStatus
from app.schemas.task import (
    MaintenanceTaskCreate, MaintenanceTaskUpdate,
    MaintenanceTaskResponse, MaintenanceTaskListResponse
)

router = APIRouter()


@router.post("", response_model=MaintenanceTaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: MaintenanceTaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new maintenance task"""
    new_task = MaintenanceTask(
        **task_data.model_dump(),
        created_by=current_user.id
    )
    
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    return new_task


@router.get("", response_model=MaintenanceTaskListResponse)
async def list_tasks(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    task_type: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_to: Optional[UUID] = None,
    equipment_id: Optional[UUID] = None,
    due_date_from: Optional[datetime] = None,
    due_date_to: Optional[datetime] = None,
    created_from: Optional[datetime] = None,
    created_to: Optional[datetime] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List tasks with enhanced filters and pagination"""
    query = db.query(MaintenanceTask)
    
    # Apply search filter (title and description)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                MaintenanceTask.title.ilike(search_term),
                MaintenanceTask.description.ilike(search_term)
            )
        )
    
    # Apply status filter
    if status:
        query = query.filter(MaintenanceTask.status == status)
    
    # Apply task_type filter
    if task_type:
        query = query.filter(MaintenanceTask.task_type == task_type)
    
    # Apply priority filter
    if priority:
        query = query.filter(MaintenanceTask.priority == priority)
    
    # Apply assigned_to filter
    if assigned_to:
        query = query.filter(MaintenanceTask.assigned_to == assigned_to)
    
    # Apply equipment_id filter
    if equipment_id:
        query = query.filter(MaintenanceTask.equipment_id == equipment_id)
    
    # Apply due_date range filters
    if due_date_from:
        query = query.filter(MaintenanceTask.due_date >= due_date_from)
    if due_date_to:
        query = query.filter(MaintenanceTask.due_date <= due_date_to)
    
    # Apply created_at range filters
    if created_from:
        query = query.filter(MaintenanceTask.created_at >= created_from)
    if created_to:
        query = query.filter(MaintenanceTask.created_at <= created_to)
    
    # Get total count
    total = query.count()
    
    # Apply sorting (most recent first by default)
    query = query.order_by(MaintenanceTask.created_at.desc())
    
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


@router.get("/{task_id}", response_model=MaintenanceTaskResponse)
async def get_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get task by ID"""
    task = db.query(MaintenanceTask).filter(MaintenanceTask.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    return task


@router.put("/{task_id}", response_model=MaintenanceTaskResponse)
async def update_task(
    task_id: UUID,
    task_data: MaintenanceTaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update task"""
    task = db.query(MaintenanceTask).filter(MaintenanceTask.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    # Update fields
    for field, value in task_data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    
    db.commit()
    db.refresh(task)
    return task


@router.post("/{task_id}/complete", response_model=MaintenanceTaskResponse)
async def complete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark task as completed"""
    task = db.query(MaintenanceTask).filter(MaintenanceTask.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    task.status = TaskStatus.COMPLETED
    task.completed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete task"""
    task = db.query(MaintenanceTask).filter(MaintenanceTask.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    db.delete(task)
    db.commit()
    return None


@router.get("/statistics")
async def get_task_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get task statistics for dashboard and analytics"""
    from app.models.maintenance import TaskPriority
    
    # Count by status
    status_counts = {}
    for task_status in TaskStatus:
        count = db.query(MaintenanceTask).filter(MaintenanceTask.status == task_status).count()
        status_counts[task_status.value] = count
    
    # Count by priority
    priority_counts = {}
    for task_priority in TaskPriority:
        count = db.query(MaintenanceTask).filter(
            MaintenanceTask.priority == task_priority,
            MaintenanceTask.status != TaskStatus.COMPLETED,
            MaintenanceTask.status != TaskStatus.CANCELLED
        ).count()
        priority_counts[task_priority.value] = count
    
    # Count overdue tasks
    now = datetime.utcnow()
    overdue_count = db.query(MaintenanceTask).filter(
        MaintenanceTask.due_date < now,
        MaintenanceTask.status != TaskStatus.COMPLETED,
        MaintenanceTask.status != TaskStatus.CANCELLED
    ).count()
    
    # Count tasks due soon (next 7 days)
    from datetime import timedelta
    next_week = now + timedelta(days=7)
    due_soon_count = db.query(MaintenanceTask).filter(
        MaintenanceTask.due_date >= now,
        MaintenanceTask.due_date <= next_week,
        MaintenanceTask.status != TaskStatus.COMPLETED,
        MaintenanceTask.status != TaskStatus.CANCELLED
    ).count()
    
    # Get total counts
    total_tasks = db.query(MaintenanceTask).count()
    active_tasks = db.query(MaintenanceTask).filter(
        MaintenanceTask.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS])
    ).count()
    
    return {
        "total_tasks": total_tasks,
        "active_tasks": active_tasks,
        "by_status": status_counts,
        "by_priority": priority_counts,
        "overdue_count": overdue_count,
        "due_soon_count": due_soon_count
    }


