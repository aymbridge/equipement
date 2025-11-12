# Quick Start - Run Locally (No Docker)

Since PostgreSQL and Redis are already running as system services, you can run the application locally for development.

## Setup Backend

```bash
cd /home/aym/equipement/backend

# Create .env file
cat > .env << 'EOF'
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/siteflow_equipements
SECRET_KEY=super-secret-key-change-in-production
BACKEND_CORS_ORIGINS=http://localhost:5173,http://localhost:3000
STORAGE_TYPE=local
LOCAL_STORAGE_PATH=./uploads
REDIS_URL=redis://localhost:6379/0
EOF

# Install Python dependencies (if not already done)
pip install -r requirements.txt

# Create database
createdb siteflow_equipements 2>/dev/null || echo "Database may already exist"

# Run migrations
alembic upgrade head

# Seed sample data
python seed_data.py

#start venv
source venv/bin/activate

# Start backend
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

Backend will be available at: http://localhost:8001  
API Docs at: http://localhost:8001/api/v1/docs

## Setup Frontend (in a new terminal)

```bash
cd /home/aym/equipement/frontend

# Create .env.local
echo "VITE_API_URL=http://localhost:8001" > .env.local

# Install dependencies (if not already done)
npm install

# Start frontend
npm run dev
```

Frontend will be available at: http://localhost:5173

## Login

Use these test credentials:
- **Admin**: admin@example.com / admin123
- **Manager**: manager@example.com / manager123
- **Technician**: tech@example.com / tech123
- **Viewer**: viewer@example.com / viewer123

## Troubleshooting

### Port 8001 in use
```bash
lsof -i :8001
# Kill the process or use a different port
```

### Database connection error
```bash
# Check PostgreSQL is running
systemctl status postgresql

# Test connection
psql -U postgres -d siteflow_equipements -c "SELECT 1;"
```

### Frontend can't connect to backend
- Check backend is running on port 8001
- Check VITE_API_URL in frontend/.env.local
- Check CORS settings in backend/.env


