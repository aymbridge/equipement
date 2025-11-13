"""
Dashboard statistics endpoints
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.equipment import Equipment, EquipmentStatus
from app.models.maintenance import MaintenanceTask, TaskStatus
from pydantic import BaseModel


class DashboardStats(BaseModel):
    """Dashboard statistics response"""
    total_equipment: int
    pending_tasks: int
    in_maintenance: int
    overdue_tasks: int
    equipment_by_status: dict
    tasks_by_status: dict


router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get dashboard statistics"""
    
    # Total equipment count
    total_equipment = db.query(Equipment).count()
    
    # Equipment in maintenance
    in_maintenance = db.query(Equipment).filter(
        Equipment.status == EquipmentStatus.IN_MAINTENANCE
    ).count()
    
    # Pending tasks (PENDING + IN_PROGRESS = active tasks)
    pending_tasks = db.query(MaintenanceTask).filter(
        MaintenanceTask.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS])
    ).count()
    
    # Overdue tasks (active tasks with due_date in the past)
    now = datetime.utcnow()
    overdue_tasks = db.query(MaintenanceTask).filter(
        and_(
            MaintenanceTask.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS]),
            MaintenanceTask.due_date < now,
            MaintenanceTask.due_date.isnot(None)
        )
    ).count()
    
    # Equipment by status
    equipment_by_status_raw = db.query(
        Equipment.status,
        func.count(Equipment.id)
    ).group_by(Equipment.status).all()
    
    equipment_by_status = {
        status.value if hasattr(status, 'value') else str(status): count 
        for status, count in equipment_by_status_raw
    }
    
    # Tasks by status
    tasks_by_status_raw = db.query(
        MaintenanceTask.status,
        func.count(MaintenanceTask.id)
    ).group_by(MaintenanceTask.status).all()
    
    tasks_by_status = {
        status.value if hasattr(status, 'value') else str(status): count 
        for status, count in tasks_by_status_raw
    }
    
    return DashboardStats(
        total_equipment=total_equipment,
        pending_tasks=pending_tasks,
        in_maintenance=in_maintenance,
        overdue_tasks=overdue_tasks,
        equipment_by_status=equipment_by_status,
        tasks_by_status=tasks_by_status
    )

