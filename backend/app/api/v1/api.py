"""
API v1 router
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, equipment, tasks, checklists, reports, dashboard, users, settings

api_router = APIRouter()

# Include endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(equipment.router, prefix="/equipment", tags=["equipment"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(checklists.router, prefix="/checklists", tags=["checklists"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(settings.router, prefix="/settings", tags=["settings"])


