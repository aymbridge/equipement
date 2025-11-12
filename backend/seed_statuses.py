"""
Seed default status definitions
"""
from app.core.database import SessionLocal
from app.models.status_definition import StatusDefinition


def seed_status_definitions():
    """Seed default equipment status definitions"""
    db = SessionLocal()
    
    try:
        # Check if statuses already exist
        existing_count = db.query(StatusDefinition).count()
        if existing_count > 0:
            print(f"⚠️  Status definitions already exist ({existing_count} found). Skipping seed.")
            return
        
        print("🎨 Seeding default status definitions...")
        
        default_statuses = [
            {
                "status_key": "AVAILABLE",
                "label": "Available",
                "color": "bg-green-500 text-white border-green-600 hover:bg-green-600",
                "description": "Equipment is available for use",
                "is_active": True,
                "is_system": True,
                "order_index": 1
            },
            {
                "status_key": "IN_USE",
                "label": "In Use",
                "color": "bg-blue-500 text-white border-blue-600 hover:bg-blue-600",
                "description": "Equipment is currently being used",
                "is_active": True,
                "is_system": True,
                "order_index": 2
            },
            {
                "status_key": "IN_MAINTENANCE",
                "label": "In Maintenance",
                "color": "bg-yellow-500 text-white border-yellow-600 hover:bg-yellow-600",
                "description": "Equipment is under maintenance",
                "is_active": True,
                "is_system": True,
                "order_index": 3
            },
            {
                "status_key": "AWAITING_INSPECTION",
                "label": "Awaiting Inspection",
                "color": "bg-orange-500 text-white border-orange-600 hover:bg-orange-600",
                "description": "Equipment awaiting inspection",
                "is_active": True,
                "is_system": True,
                "order_index": 4
            },
            {
                "status_key": "OUT_OF_SERVICE",
                "label": "Out of Service",
                "color": "bg-red-500 text-white border-red-600 hover:bg-red-600",
                "description": "Equipment is not operational",
                "is_active": True,
                "is_system": True,
                "order_index": 5
            },
            {
                "status_key": "RENTAL",
                "label": "Rental",
                "color": "bg-purple-500 text-white border-purple-600 hover:bg-purple-600",
                "description": "Rental equipment",
                "is_active": True,
                "is_system": True,
                "order_index": 6
            },
        ]
        
        for status_data in default_statuses:
            status = StatusDefinition(**status_data)
            db.add(status)
        
        db.commit()
        
        print(f"✅ Seeded {len(default_statuses)} default status definitions")
        print("\n🎨 Status definitions created:")
        for status_data in default_statuses:
            print(f"   - {status_data['label']} ({status_data['status_key']})")
        
    except Exception as e:
        print(f"❌ Error seeding status definitions: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_status_definitions()

