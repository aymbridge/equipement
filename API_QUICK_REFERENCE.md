# API Quick Reference

Base URL: `http://localhost:8000/api/v1`

## Authentication

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "TECHNICIAN"
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <access_token>
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJ..."
}
```

## Equipment

### List Equipment
```http
GET /equipment?page=1&page_size=20&search=drill&status=AVAILABLE
Authorization: Bearer <access_token>
```

Query parameters:
- `page` (int): Page number (default: 1)
- `page_size` (int): Items per page (default: 20, max: 100)
- `search` (string): Search in name, description, codes
- `status` (string): Filter by status
- `category_id` (UUID): Filter by category
- `family_id` (UUID): Filter by family

### Get Equipment
```http
GET /equipment/{equipment_id}
Authorization: Bearer <access_token>
```

### Create Equipment
```http
POST /equipment
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Cordless Drill",
  "description": "18V cordless drill",
  "status": "AVAILABLE",
  "internal_code": "DRL-001",
  "category_id": "uuid",
  "family_id": "uuid",
  "custom_fields": {
    "voltage": "18V",
    "weight": "2.5kg"
  }
}
```

### Update Equipment
```http
PUT /equipment/{equipment_id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "IN_MAINTENANCE"
}
```

### Delete Equipment
```http
DELETE /equipment/{equipment_id}
Authorization: Bearer <access_token>
```

### Create Technical Sheet
```http
POST /equipment/{equipment_id}/technical-sheet
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "manufacturer": "Example Corp",
  "model": "XYZ-123",
  "serial_number": "SN123456",
  "purchase_date": "2024-01-01",
  "warranty_expiry": "2025-01-01",
  "specifications": {
    "voltage": "18V",
    "max_torque": "60Nm"
  }
}
```

## Categories

### List Categories
```http
GET /equipment/categories
Authorization: Bearer <access_token>
```

### Create Category
```http
POST /equipment/categories
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Power Tools",
  "description": "Electric and battery-powered tools"
}
```

## Families

### List Families
```http
GET /equipment/families
Authorization: Bearer <access_token>
```

### Create Family
```http
POST /equipment/families
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Drills",
  "custom_code": "DRL",
  "description": "All types of drills"
}
```

## Tasks

### List Tasks
```http
GET /tasks?page=1&status=PENDING&assigned_to={user_id}&equipment_id={equipment_id}
Authorization: Bearer <access_token>
```

### Get Task
```http
GET /tasks/{task_id}
Authorization: Bearer <access_token>
```

### Create Task
```http
POST /tasks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "equipment_id": "uuid",
  "task_type": "PREVENTIVE",
  "title": "Quarterly Maintenance",
  "description": "Check all components",
  "assigned_to": "uuid",
  "priority": "MEDIUM",
  "due_date": "2024-12-31T23:59:59",
  "is_recurring": false
}
```

### Update Task
```http
PUT /tasks/{task_id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "priority": "HIGH"
}
```

### Complete Task
```http
POST /tasks/{task_id}/complete
Authorization: Bearer <access_token>
```

### Delete Task
```http
DELETE /tasks/{task_id}
Authorization: Bearer <access_token>
```

## Enums

### EquipmentStatus
- `RENTAL`
- `IN_USE`
- `AWAITING_INSPECTION`
- `AVAILABLE`
- `OUT_OF_SERVICE`
- `IN_MAINTENANCE`

### TaskType
- `PREVENTIVE`
- `CORRECTIVE`
- `CALIBRATION`
- `REPAIR`
- `INSPECTION`

### TaskPriority
- `LOW`
- `MEDIUM`
- `HIGH`
- `URGENT`

### TaskStatus
- `PENDING`
- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

### UserRole
- `ADMINISTRATOR`
- `MANAGER`
- `TECHNICIAN`
- `VIEWER`

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Invalid input data"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "Not enough permissions"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 422 Validation Error
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

## Pagination Response Format

```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "page_size": 20,
  "pages": 5
}
```

## Usage Examples with cURL

### Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### List Equipment
```bash
curl http://localhost:8000/api/v1/equipment \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Equipment
```bash
curl -X POST http://localhost:8000/api/v1/equipment \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Drill",
    "description": "Brand new drill",
    "status": "AVAILABLE"
  }'
```

## Interactive Documentation

For full interactive API documentation, visit:
- Swagger UI: http://localhost:8000/api/v1/docs
- ReDoc: http://localhost:8000/api/v1/redoc


