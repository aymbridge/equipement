# Siteflow Equipements

A comprehensive equipment and maintenance management system built with FastAPI and React.

## 🚀 Features

### Phase 1 - Core Foundation (Implemented)
- ✅ User authentication with JWT tokens
- ✅ Equipment registry with CRUD operations
- ✅ Technical sheets and documentation
- ✅ Equipment categorization (categories & families)
- ✅ Equipment assignment tracking
- ✅ Location tracking
- ✅ QR code generation
- ✅ Role-based access control (Administrator, Manager, Technician, Viewer)

### Phase 2 - Maintenance Management (Implemented)
- ✅ Maintenance task management
- ✅ Task assignment and scheduling
- ✅ Checklist system with templates
- ✅ Task status tracking
- ⚠️ Photo capture and annotations (Backend ready)
- ⚠️ Electronic signatures (Backend ready)
- ⚠️ PDF report generation (Backend ready)
- ⚠️ Notification system (Backend ready)

### Upcoming Features
- 🔜 Advanced checklist completion UI
- 🔜 Mobile camera integration
- 🔜 Signature pad component
- 🔜 PDF report viewer
- 🔜 Real-time notifications
- 🔜 Analytics dashboard
- 🔜 Recurring task automation
- 🔜 Advanced search and filtering

## 📋 Tech Stack

### Backend
- **Framework**: FastAPI 0.109+
- **Database**: PostgreSQL 15+
- **ORM**: SQLAlchemy 2.0+
- **Migrations**: Alembic
- **Authentication**: JWT with bcrypt
- **File Storage**: Local / AWS S3
- **Cache**: Redis
- **PDF Generation**: ReportLab / WeasyPrint

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui + Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+
- Redis (optional, for caching)

### Quick Start with Docker

1. Clone the repository:
```bash
git clone <repository-url>
cd equipement
```

2. Start all services with Docker Compose:
```bash
docker-compose up -d
```

3. Run database migrations:
```bash
docker-compose exec backend alembic upgrade head
```

4. Access the application:
- Frontend: http://localhost
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/api/v1/docs

### Manual Setup

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file (copy from `.env.example`) and configure:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/siteflow_equipements
SECRET_KEY=your-secret-key-here
BACKEND_CORS_ORIGINS=http://localhost:5173
```

5. Create database:
```bash
createdb siteflow_equipements
```

6. Run migrations:
```bash
alembic upgrade head
```

7. Start the development server:
```bash
uvicorn main:app --reload
```

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```bash
VITE_API_URL=http://localhost:8000
```

4. Start the development server:
```bash
npm run dev
```

5. Access the app at http://localhost:5173

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/api/v1/docs
- **ReDoc**: http://localhost:8000/api/v1/redoc

## 🗄️ Database Schema

### Core Tables (Phase 1)
- `users` - User accounts and authentication
- `equipment` - Main equipment registry
- `technical_sheets` - Equipment technical specifications
- `documents` - File attachments
- `categories` - Equipment categories
- `families` - Equipment families
- `equipment_assignments` - Assignment tracking
- `equipment_locations` - Location history

### Maintenance Tables (Phase 2)
- `maintenance_tasks` - Maintenance task management
- `checklists` - Checklist templates
- `checklist_items` - Individual checklist questions
- `task_checklists` - Task-checklist associations
- `checklist_responses` - User responses
- `attachments` - Photos and files
- `signatures` - Electronic signatures
- `intervention_reports` - Generated reports
- `notifications` - User notifications

## 👥 User Roles & Permissions

| Feature | Administrator | Manager | Technician | Viewer |
|---------|--------------|---------|------------|--------|
| Create equipment | ✅ | ✅ | ❌ | ❌ |
| Edit equipment | ✅ | ✅ | Limited | ❌ |
| Delete equipment | ✅ | ✅ | ❌ | ❌ |
| Create tasks | ✅ | ✅ | Request only | ❌ |
| Assign tasks | ✅ | ✅ | ❌ | ❌ |
| Complete tasks | ✅ | ✅ | ✅ (assigned) | ❌ |
| View reports | ✅ | ✅ | Limited | Limited |
| User management | ✅ | ❌ | ❌ | ❌ |

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Deployment

### Production Build

#### Backend
```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

#### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ directory with nginx or similar
```

### Docker Production

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🔐 Security

- JWT token authentication with refresh tokens
- Password hashing with bcrypt
- Role-based access control
- CORS protection
- Input validation with Pydantic
- SQL injection prevention via ORM
- File upload size limits and type restrictions

## 📝 Environment Variables

### Backend
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
SECRET_KEY=your-secret-key
BACKEND_CORS_ORIGINS=http://localhost:3000
STORAGE_TYPE=local
LOCAL_STORAGE_PATH=./uploads
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-password
```

### Frontend
```env
VITE_API_URL=http://localhost:8000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software.

## 📞 Support

For support and questions, please contact the development team.

---

Built with ❤️ using FastAPI and React
