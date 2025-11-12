# Siteflow Equipements - Complete Setup Guide

## Quick Start (Recommended)

The fastest way to get started is using Docker Compose:

```bash
# Start all services
docker-compose up -d

# Wait for services to start (about 30 seconds)

# Run database migrations
docker-compose exec backend alembic upgrade head

# Create a superuser (optional)
docker-compose exec backend python -c "
from app.core.database import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

db = SessionLocal()
admin = User(
    email='admin@example.com',
    hashed_password=get_password_hash('admin123'),
    first_name='Admin',
    last_name='User',
    role='ADMINISTRATOR',
    is_superuser=True
)
db.add(admin)
db.commit()
print('Admin user created: admin@example.com / admin123')
"

# Access the application
# Frontend: http://localhost
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/api/v1/docs
```

## Manual Setup (Development)

### Prerequisites

Install the following on your system:
- Python 3.11 or higher
- Node.js 20 or higher
- PostgreSQL 15 or higher
- Redis (optional, for background tasks)

### Step 1: Clone and Navigate

```bash
git clone <repository-url>
cd equipement
```

### Step 2: Database Setup

```bash
# Start PostgreSQL (if not running)
# Create database
createdb siteflow_equipements

# Or using psql:
psql -U postgres
CREATE DATABASE siteflow_equipements;
\q
```

### Step 3: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/siteflow_equipements
SECRET_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(32))")
BACKEND_CORS_ORIGINS=http://localhost:5173,http://localhost:3000
STORAGE_TYPE=local
LOCAL_STORAGE_PATH=./uploads
EOF

# Run migrations
alembic upgrade head

# Create initial admin user
python -c "
from app.core.database import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

db = SessionLocal()
admin = User(
    email='admin@example.com',
    hashed_password=get_password_hash('admin123'),
    first_name='Admin',
    last_name='User',
    role='ADMINISTRATOR',
    is_superuser=True
)
db.add(admin)
db.commit()
print('Admin user created successfully!')
print('Email: admin@example.com')
print('Password: admin123')
db.close()
"

# Start backend server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at http://localhost:8000

### Step 4: Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
echo "VITE_API_URL=http://localhost:8000" > .env.local

# Start development server
npm run dev
```

Frontend will be available at http://localhost:5173

### Step 5: Login

1. Open http://localhost:5173 in your browser
2. Login with:
   - Email: `admin@example.com`
   - Password: `admin123`

## Creating Database Migrations

When you modify database models:

```bash
cd backend

# Generate migration
alembic revision --autogenerate -m "Description of changes"

# Review the generated migration in alembic/versions/

# Apply migration
alembic upgrade head

# Rollback if needed
alembic downgrade -1
```

## Common Issues & Solutions

### Issue: Port already in use

**Solution**: Change ports in docker-compose.yml or stop conflicting services

```bash
# Check what's using port 8000
lsof -i :8000  # On Linux/Mac
netstat -ano | findstr :8000  # On Windows

# Kill the process or change the port
```

### Issue: Database connection error

**Solution**: Check PostgreSQL is running and credentials are correct

```bash
# Test PostgreSQL connection
psql -U postgres -d siteflow_equipements

# If using Docker:
docker-compose logs postgres
```

### Issue: Frontend can't connect to backend

**Solution**: Check CORS settings in backend and API URL in frontend

1. Verify `BACKEND_CORS_ORIGINS` in backend `.env`
2. Verify `VITE_API_URL` in frontend `.env.local`
3. Check backend is running on correct port

### Issue: npm install fails

**Solution**: Clear cache and retry

```bash
cd frontend
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Issue: Alembic migration fails

**Solution**: Check database state and reset if needed

```bash
# Check current migration version
alembic current

# Reset to base (WARNING: drops all tables)
alembic downgrade base
alembic upgrade head
```

## Development Workflow

### Running Tests

Backend:
```bash
cd backend
pytest
pytest --cov=app tests/  # With coverage
```

Frontend:
```bash
cd frontend
npm test
```

### Code Formatting

Backend:
```bash
cd backend
black .
flake8 .
mypy .
```

Frontend:
```bash
cd frontend
npm run lint
```

### Building for Production

Backend:
```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

Frontend:
```bash
cd frontend
npm run build
# Serve the dist/ directory
```

## Environment Variables Reference

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:pass@host:port/dbname

# Security
SECRET_KEY=your-secret-key-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
BACKEND_CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# File Storage
STORAGE_TYPE=local  # or "s3"
LOCAL_STORAGE_PATH=./uploads

# AWS S3 (if STORAGE_TYPE=s3)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=your-bucket
AWS_REGION=us-east-1

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Redis
REDIS_URL=redis://localhost:6379/0
```

### Frontend (.env.local)

```env
VITE_API_URL=http://localhost:8000
```

## API Documentation

Once backend is running:
- **Swagger UI**: http://localhost:8000/api/v1/docs
- **ReDoc**: http://localhost:8000/api/v1/redoc
- **OpenAPI JSON**: http://localhost:8000/api/v1/openapi.json

## Next Steps

1. **Explore the API**: Visit http://localhost:8000/api/v1/docs
2. **Create equipment**: Use the Equipment page to add your first equipment
3. **Create tasks**: Assign maintenance tasks to equipment
4. **Customize**: Modify models, add custom fields, create categories

## Getting Help

- Check the [README.md](README.md) for feature overview
- Review the [product_specs.md](product_specs.md) for detailed requirements
- Check API documentation for endpoint details
- Review model definitions in `backend/app/models/`

## Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment guide (coming soon).

Key considerations:
- Use strong SECRET_KEY
- Configure HTTPS
- Set up proper CORS origins
- Use production database credentials
- Enable database backups
- Configure file storage (S3 recommended)
- Set up monitoring and logging
- Configure email for notifications


