# Siteflow Equipements - Backend

FastAPI backend for the Siteflow Equipements application.

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables (copy and modify):
```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: Secret key for JWT tokens
- `BACKEND_CORS_ORIGINS`: Allowed CORS origins

4. Initialize database:
```bash
# Create database
createdb siteflow_equipements

# Run migrations
alembic upgrade head
```

5. Create initial migration (if needed):
```bash
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## Running the Application

Development server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or:
```bash
python main.py
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/api/v1/docs
- ReDoc: http://localhost:8000/api/v1/redoc

## Project Structure

```
backend/
├── app/
│   ├── api/v1/
│   │   ├── endpoints/    # API route handlers
│   │   └── api.py        # API router
│   ├── core/
│   │   ├── config.py     # Configuration
│   │   ├── database.py   # Database setup
│   │   └── security.py   # Authentication
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas
│   ├── services/         # Business logic
│   └── utils/            # Utilities
├── alembic/              # Database migrations
├── tests/                # Tests
├── requirements.txt      # Dependencies
└── main.py              # Application entry point
```

## Authentication

The API uses JWT tokens for authentication. Include the token in requests:

```
Authorization: Bearer <access_token>
```

## User Roles

- **ADMINISTRATOR**: Full system access
- **MANAGER**: Can manage equipment and tasks
- **TECHNICIAN**: Can complete assigned tasks
- **VIEWER**: Read-only access


