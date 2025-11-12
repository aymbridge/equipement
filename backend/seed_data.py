"""
Seed script to populate database with sample data for development
"""
from app.core.database import SessionLocal
from app.models.user import User, UserRole
from app.models.equipment import Equipment, Category, Family, TechnicalSheet, EquipmentStatus
from app.models.maintenance import MaintenanceTask, TaskType, TaskPriority, TaskStatus
from app.core.security import get_password_hash
from datetime import datetime, timedelta
import uuid

def seed_database():
    db = SessionLocal()
    
    try:
        print("🌱 Starting database seeding...")
        
        # Check if data already exists
        if db.query(User).count() > 0:
            print("⚠️  Database already contains data. Skipping seed.")
            return
        
        # Create users
        print("👥 Creating users...")
        admin = User(
            email="admin@example.com",
            hashed_password=get_password_hash("admin123"),
            first_name="Admin",
            last_name="User",
            role=UserRole.ADMINISTRATOR,
            is_superuser=True
        )
        
        manager = User(
            email="manager@example.com",
            hashed_password=get_password_hash("manager123"),
            first_name="John",
            last_name="Manager",
            role=UserRole.MANAGER
        )
        
        technician = User(
            email="tech@example.com",
            hashed_password=get_password_hash("tech123"),
            first_name="Mike",
            last_name="Technician",
            role=UserRole.TECHNICIAN
        )
        
        viewer = User(
            email="viewer@example.com",
            hashed_password=get_password_hash("viewer123"),
            first_name="Jane",
            last_name="Viewer",
            role=UserRole.VIEWER
        )
        
        db.add_all([admin, manager, technician, viewer])
        db.flush()
        
        # Create categories
        print("📁 Creating categories...")
        categories = [
            Category(name="Power Tools", description="Electric and battery-powered tools"),
            Category(name="Hand Tools", description="Manual tools"),
            Category(name="Safety Equipment", description="Personal protective equipment"),
            Category(name="Measuring Instruments", description="Measurement and testing devices"),
        ]
        db.add_all(categories)
        db.flush()
        
        # Create families
        print("🏷️  Creating families...")
        families = [
            Family(name="Drills", custom_code="DRL"),
            Family(name="Saws", custom_code="SAW"),
            Family(name="Helmets", custom_code="HLM"),
            Family(name="Multimeters", custom_code="MTR"),
        ]
        db.add_all(families)
        db.flush()
        
        # Create equipment
        print("🔧 Creating equipment...")
        equipment_list = []
        
        # Drills
        for i in range(1, 6):
            eq = Equipment(
                name=f"Cordless Drill {i}",
                description="18V cordless drill with battery",
                status=EquipmentStatus.AVAILABLE if i % 2 == 0 else EquipmentStatus.IN_USE,
                internal_code=f"DRL-{1000+i}",
                category_id=categories[0].id,
                family_id=families[0].id,
                created_by=admin.id
            )
            equipment_list.append(eq)
        
        # Saws
        for i in range(1, 4):
            eq = Equipment(
                name=f"Circular Saw {i}",
                description="Professional circular saw",
                status=EquipmentStatus.AVAILABLE,
                internal_code=f"SAW-{2000+i}",
                category_id=categories[0].id,
                family_id=families[1].id,
                created_by=admin.id
            )
            equipment_list.append(eq)
        
        # Safety helmets
        for i in range(1, 11):
            eq = Equipment(
                name=f"Safety Helmet {i}",
                description="Industrial safety helmet",
                status=EquipmentStatus.AVAILABLE,
                internal_code=f"HLM-{3000+i}",
                category_id=categories[2].id,
                family_id=families[2].id,
                created_by=manager.id
            )
            equipment_list.append(eq)
        
        db.add_all(equipment_list)
        db.flush()
        
        # Create technical sheets for some equipment
        print("📋 Creating technical sheets...")
        for eq in equipment_list[:5]:
            sheet = TechnicalSheet(
                equipment_id=eq.id,
                manufacturer="Example Corp",
                model=f"Model-{eq.internal_code}",
                serial_number=f"SN{uuid.uuid4().hex[:8].upper()}",
                purchase_date=(datetime.now() - timedelta(days=365)).date(),
                warranty_expiry=(datetime.now() + timedelta(days=365)).date(),
                specifications={
                    "voltage": "18V",
                    "weight": "2.5kg",
                    "max_torque": "60Nm"
                }
            )
            db.add(sheet)
        
        # Create maintenance tasks
        print("✅ Creating maintenance tasks...")
        tasks = [
            MaintenanceTask(
                equipment_id=equipment_list[0].id,
                task_type=TaskType.PREVENTIVE,
                title="Quarterly Maintenance Check",
                description="Check battery health and mechanical parts",
                assigned_to=technician.id,
                priority=TaskPriority.MEDIUM,
                status=TaskStatus.PENDING,
                due_date=datetime.now() + timedelta(days=7),
                created_by=manager.id
            ),
            MaintenanceTask(
                equipment_id=equipment_list[1].id,
                task_type=TaskType.INSPECTION,
                title="Safety Inspection",
                description="Annual safety inspection required",
                assigned_to=technician.id,
                priority=TaskPriority.HIGH,
                status=TaskStatus.IN_PROGRESS,
                due_date=datetime.now() + timedelta(days=3),
                created_by=manager.id
            ),
            MaintenanceTask(
                equipment_id=equipment_list[2].id,
                task_type=TaskType.CORRECTIVE,
                title="Repair Blade Guard",
                description="Blade guard is loose and needs repair",
                assigned_to=technician.id,
                priority=TaskPriority.URGENT,
                status=TaskStatus.PENDING,
                due_date=datetime.now() + timedelta(days=1),
                created_by=manager.id
            ),
            MaintenanceTask(
                equipment_id=equipment_list[0].id,
                task_type=TaskType.PREVENTIVE,
                title="Battery Replacement",
                description="Replace aging battery pack",
                assigned_to=technician.id,
                priority=TaskPriority.LOW,
                status=TaskStatus.COMPLETED,
                due_date=datetime.now() - timedelta(days=5),
                completed_at=datetime.now() - timedelta(days=2),
                created_by=manager.id
            ),
        ]
        db.add_all(tasks)
        
        db.commit()
        
        print("✅ Database seeded successfully!")
        print("\n📊 Created:")
        print(f"   - {db.query(User).count()} users")
        print(f"   - {db.query(Category).count()} categories")
        print(f"   - {db.query(Family).count()} families")
        print(f"   - {db.query(Equipment).count()} equipment items")
        print(f"   - {db.query(TechnicalSheet).count()} technical sheets")
        print(f"   - {db.query(MaintenanceTask).count()} maintenance tasks")
        
        print("\n🔐 Test Users:")
        print("   Admin: admin@example.com / admin123")
        print("   Manager: manager@example.com / manager123")
        print("   Technician: tech@example.com / tech123")
        print("   Viewer: viewer@example.com / viewer123")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()


