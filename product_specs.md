# Siteflow Equipements - Product Specification

## 1. Executive Summary

Siteflow Equipements is a digital maintenance log and asset management system designed for industrial, construction, and service companies. The application provides comprehensive equipment tracking, maintenance management, and documentation capabilities accessible via web and mobile platforms.

### Target Users
- Industrial companies
- Construction firms
- Service companies
- Logistics operations
- Chemical & pharmaceutical industries
- Electronics manufacturers
- Maintenance service providers
- Work at height specialists

---

## 3. Core Features

### 3.1 Equipment & Asset Management

#### 3.1.1 Equipment Registry
**Description**: Comprehensive digital registry for all company equipment and assets.

**Functional Requirements**:
- Create equipment records with unique identifiers
- Assign equipment statuses (rental, in use, awaiting inspection, available, etc.)
- Support custom equipment fields and properties
- Enable hierarchical equipment structures (assemblies/sub-assemblies)
- Support external equipment codes for integration with existing systems
- Store complete equipment history and audit trail

**Data Model**:
```
Equipment {
  id: UUID
  name: string
  description: string
  status: enum [RENTAL, IN_USE, AWAITING_INSPECTION, AVAILABLE, OUT_OF_SERVICE]
  external_code: string (optional)
  custom_fields: JSON
  parent_equipment_id: UUID (optional, for assemblies)
  created_at: timestamp
  updated_at: timestamp
}
```

#### 3.1.2 Technical Sheets
**Description**: Detailed technical documentation for each equipment item.

**Functional Requirements**:
- Store equipment specifications and technical details
- Upload and attach technical documents (PDFs, images, manuals)
- Track document versions and validity dates
- Set expiration reminders for documents
- Support multiple document types (manuals, certifications, warranties)

**Data Model**:
```
TechnicalSheet {
  id: UUID
  equipment_id: UUID (foreign key)
  specifications: JSON
  purchase_date: date
  warranty_expiry: date
  manufacturer: string
  model: string
  serial_number: string
}

Document {
  id: UUID
  equipment_id: UUID (foreign key)
  document_type: enum [MANUAL, CERTIFICATION, WARRANTY, OTHER]
  file_url: string
  file_name: string
  validity_date: date (optional)
  is_sensitive: boolean
  uploaded_at: timestamp
}
```

#### 3.1.3 Equipment Catalogue
**Description**: Standardized catalogue of equipment types for consistent data entry.

**Functional Requirements**:
- Create equipment templates with predefined fields
- Categorize equipment by type, family, or category
- Quick equipment creation from catalogue templates
- Manage equipment families and categories

**Data Model**:
```
EquipmentCatalogue {
  id: UUID
  name: string
  description: string
  category_id: UUID (foreign key)
  family_id: UUID (foreign key)
  default_fields: JSON
  template_specifications: JSON
}

Category {
  id: UUID
  name: string
  description: string
}

Family {
  id: UUID
  name: string
  custom_code: string
  description: string
}
```

#### 3.1.4 Equipment Assignment
**Description**: Assign equipment to projects, orders, sites, or personnel.

**Functional Requirements**:
- Associate equipment with specific projects
- Link equipment to products or orders
- Assign equipment to users/operators
- Track assignment history
- View equipment allocation across all projects/sites
- Support bulk assignment operations

**Data Model**:
```
EquipmentAssignment {
  id: UUID
  equipment_id: UUID (foreign key)
  assignment_type: enum [PROJECT, ORDER, PRODUCT, USER, SITE]
  assignment_id: UUID (foreign key to relevant entity)
  assigned_at: timestamp
  assigned_by: UUID (user)
  returned_at: timestamp (optional)
  notes: text
}
```

#### 3.1.5 Geolocation
**Description**: Track equipment location declaratively.

**Functional Requirements**:
- Set declarative location for equipment (site, factory, field)
- View equipment location on projects/sites
- Filter equipment by location
- Track location history
- Support location-based equipment search

**Data Model**:
```
EquipmentLocation {
  id: UUID
  equipment_id: UUID (foreign key)
  location_type: enum [SITE, FACTORY, FIELD, WAREHOUSE]
  location_name: string
  coordinates: point (latitude, longitude) (optional)
  set_at: timestamp
  set_by: UUID (user)
}
```

### 3.2 Maintenance Management

#### 3.2.1 Maintenance Task Management
**Description**: Create and manage preventive and corrective maintenance tasks.

**Functional Requirements**:
- Create maintenance tasks for equipment
- Support task types: preventive, corrective, calibration, repair, inspection
- Schedule recurring tasks (daily, weekly, monthly, quarterly, annually)
- Assign tasks to users/technicians
- Set task priority and deadlines
- Track task status (pending, in progress, completed, cancelled)
- Support task dependencies

**Data Model**:
```
MaintenanceTask {
  id: UUID
  equipment_id: UUID (foreign key)
  task_type: enum [PREVENTIVE, CORRECTIVE, CALIBRATION, REPAIR, INSPECTION]
  title: string
  description: text
  assigned_to: UUID (user) (optional)
  priority: enum [LOW, MEDIUM, HIGH, URGENT]
  status: enum [PENDING, IN_PROGRESS, COMPLETED, CANCELLED]
  due_date: timestamp
  completed_at: timestamp (optional)
  is_recurring: boolean
  recurrence_pattern: string (cron expression for recurring tasks)
  created_by: UUID (user)
  created_at: timestamp
}
```

#### 3.2.2 Checklists & Forms
**Description**: Structured checklists to guide maintenance procedures.

**Functional Requirements**:
- Create custom checklists for different maintenance types
- Support multiple checklist item types:
  - Yes/No questions
  - Text input
  - Numeric input
  - Photo capture
  - Signature capture
  - Date/time input
- Pre-parameterized forms for common interventions
- Validation rules for checklist items
- Generate PDF reports from completed checklists
- Template management for reusable checklists

**Data Model**:
```
Checklist {
  id: UUID
  name: string
  description: text
  checklist_type: enum [MAINTENANCE, INSPECTION, VALIDATION, QUALITY_CONTROL]
  is_template: boolean
  created_by: UUID (user)
  created_at: timestamp
}

ChecklistItem {
  id: UUID
  checklist_id: UUID (foreign key)
  item_type: enum [YES_NO, TEXT, NUMERIC, PHOTO, SIGNATURE, DATE, TIME]
  question: text
  is_required: boolean
  validation_rules: JSON
  ordering: integer
}

TaskChecklist {
  id: UUID
  task_id: UUID (foreign key)
  checklist_id: UUID (foreign key)
  status: enum [NOT_STARTED, IN_PROGRESS, COMPLETED]
}

ChecklistResponse {
  id: UUID
  task_checklist_id: UUID (foreign key)
  checklist_item_id: UUID (foreign key)
  response_value: text
  response_file_url: string (optional, for photos/signatures)
  responded_by: UUID (user)
  responded_at: timestamp
}
```

#### 3.2.3 Photo & Signature Capture
**Description**: Capture visual evidence and approvals during maintenance.

**Functional Requirements**:
- Capture photos with mobile camera
- Annotate photos (draw, add text, highlight)
- Capture electronic signatures
- Associate photos/signatures with specific checklist items or tasks
- Support multiple signatures per task (operator, supervisor, client)
- Store signature metadata (name, role, timestamp)

**Data Model**:
```
Attachment {
  id: UUID
  attachment_type: enum [PHOTO, SIGNATURE, DOCUMENT]
  task_id: UUID (foreign key) (optional)
  checklist_response_id: UUID (foreign key) (optional)
  file_url: string
  file_name: string
  has_annotations: boolean
  annotations_data: JSON (optional)
  uploaded_by: UUID (user)
  uploaded_at: timestamp
}

Signature {
  id: UUID
  task_id: UUID (foreign key)
  signature_type: enum [OPERATOR, SUPERVISOR, CLIENT]
  signature_image_url: string
  signer_name: string
  signer_role: string
  signed_at: timestamp
}
```

#### 3.2.4 Intervention Reports
**Description**: Comprehensive reports of maintenance activities.

**Functional Requirements**:
- Auto-generate reports from completed tasks
- Include all checklist responses, photos, and signatures
- Export reports as PDF
- Share reports with internal/external stakeholders
- Customize report templates
- Store report history

**Data Model**:
```
InterventionReport {
  id: UUID
  task_id: UUID (foreign key)
  report_type: enum [MAINTENANCE, INSPECTION, REPAIR]
  generated_at: timestamp
  generated_by: UUID (user)
  pdf_url: string
  status: enum [DRAFT, FINALIZED, SHARED]
  shared_with: JSON (array of recipient emails/users)
}
```

### 3.3 Notifications & Alerts

#### 3.3.1 Automated Alerts
**Description**: Proactive notifications for maintenance events.

**Functional Requirements**:
- Document expiration alerts
- Maintenance task due date reminders
- Equipment status change notifications
- Equipment assembly/disassembly notifications
- Predictive maintenance alerts based on usage patterns
- Custom alert rules configuration

**Data Model**:
```
AlertRule {
  id: UUID
  rule_name: string
  trigger_type: enum [DOCUMENT_EXPIRY, TASK_DUE, STATUS_CHANGE, ASSEMBLY_EVENT, PREDICTIVE]
  trigger_conditions: JSON
  notification_channels: array [EMAIL, IN_APP, SMS]
  recipient_roles: array
  recipient_users: array of UUID
  is_active: boolean
  created_at: timestamp
}

Notification {
  id: UUID
  alert_rule_id: UUID (foreign key) (optional)
  notification_type: enum [ALERT, REMINDER, INFO]
  title: string
  message: text
  equipment_id: UUID (foreign key) (optional)
  task_id: UUID (foreign key) (optional)
  recipient_user_id: UUID (foreign key)
  is_read: boolean
  sent_at: timestamp
  read_at: timestamp (optional)
}
```

#### 3.3.2 Reminders
**Description**: User-configurable reminders for deadlines.

**Functional Requirements**:
- Set reminders for checklists
- Set reminders for document expiration
- Configure reminder timing (days before event)
- Support multiple reminders per item
- Snooze and dismiss functionality

**Data Model**:
```
Reminder {
  id: UUID
  reminder_type: enum [CHECKLIST, DOCUMENT, TASK, CUSTOM]
  related_id: UUID (foreign key to relevant entity)
  reminder_date: timestamp
  is_recurring: boolean
  recurrence_pattern: string (optional)
  user_id: UUID (foreign key)
  is_dismissed: boolean
  created_at: timestamp
}
```

### 3.4 Documentation & Reporting

#### 3.4.1 Document Management
**Description**: Centralized storage for equipment-related documents.

**Functional Requirements**:
- Upload documents (PDFs, images, Office files)
- Organize documents in folders/hierarchies
- Tag documents with metadata
- Version control for documents
- Set document validity/expiration dates
- Mark documents as sensitive (restricted access)
- Download individual or bulk documents
- Search documents by name, tags, or content

**Data Model**:
```
DocumentFolder {
  id: UUID
  name: string
  parent_folder_id: UUID (optional)
  equipment_id: UUID (foreign key) (optional)
  created_at: timestamp
}

EquipmentDocument {
  id: UUID
  equipment_id: UUID (foreign key)
  folder_id: UUID (foreign key) (optional)
  document_name: string
  file_url: string
  file_type: string
  file_size: integer
  version: integer
  is_sensitive: boolean
  validity_date: date (optional)
  tags: array of strings
  uploaded_by: UUID (user)
  uploaded_at: timestamp
}
```

#### 3.4.2 Equipment Lists & Exports
**Description**: Generate and export equipment inventories.

**Functional Requirements**:
- Export equipment lists to CSV/Excel
- Filter equipment by status, location, project, etc.
- Include selected fields in export
- Schedule automated exports
- Export equipment history
- Export maintenance records

#### 3.4.3 Advanced Search
**Description**: Powerful search across equipment and documents.

**Functional Requirements**:
- Search by equipment name, code, status
- Search custom fields
- Search document content
- Filter by multiple criteria simultaneously
- Save search queries for reuse
- Full-text search capability

#### 3.4.4 Analytics & Dashboards
**Description**: Visual insights into equipment and maintenance operations.

**Functional Requirements**:
- Dashboard widgets for key metrics:
  - Equipment availability rate
  - Maintenance task completion rate
  - Downtime hours by equipment
  - Maintenance costs
  - Overdue tasks
  - Equipment utilization
- Customizable dashboards per user role
- Date range filters
- Export charts and reports
- Trend analysis over time

**Data Model**:
```
Dashboard {
  id: UUID
  name: string
  user_id: UUID (foreign key)
  is_default: boolean
  widgets: JSON (array of widget configurations)
  created_at: timestamp
}

MetricSnapshot {
  id: UUID
  metric_type: enum [AVAILABILITY, COMPLETION_RATE, DOWNTIME, COST, UTILIZATION]
  value: decimal
  equipment_id: UUID (foreign key) (optional)
  period_start: timestamp
  period_end: timestamp
  recorded_at: timestamp
}
```

### 3.5 Mobile & Multi-Device Support

#### 3.5.1 Mobile App Features
**Description**: Full-featured mobile application for field operations.

**Functional Requirements**:
- Offline mode with data synchronization
- QR code / barcode scanning for equipment
- Multi-scan capability (scan multiple items at once)
- Camera integration for photos
- Touch-screen signature capture
- Voice notes (optional)
- Push notifications
- GPS location tracking
- Responsive design for tablets and phones

#### 3.5.2 Multi-Scan & Multi-Selection
**Description**: Efficient bulk operations on equipment.

**Functional Requirements**:
- Scan multiple QR codes/barcodes in sequence
- Select multiple equipment items for bulk actions
- Bulk status updates
- Bulk assignment
- Bulk document uploads

---

## 4. User Roles & Permissions

### 4.1 Role Definitions

#### Administrator
**Permissions**:
- Full system access
- User management
- Configure system settings
- Manage equipment catalogue
- Create/edit/delete all records
- Access sensitive documents
- Configure alert rules
- View all analytics

#### Manager
**Permissions**:
- View all equipment and maintenance data
- Create and assign maintenance tasks
- Approve maintenance reports
- Access analytics and dashboards
- Export reports
- Manage team assignments
- View sensitive documents (based on configuration)

#### Technician/Operator
**Permissions**:
- View assigned equipment
- View and complete assigned tasks
- Fill out checklists
- Capture photos and signatures
- Create corrective maintenance requests
- View equipment technical sheets
- Update equipment status

#### Viewer
**Permissions**:
- Read-only access to equipment data
- View maintenance reports
- View dashboards (limited)

### 4.2 Permission Matrix

| Feature | Administrator | Manager | Technician | Viewer |
|---------|--------------|---------|------------|--------|
| Create equipment | ✅ | ✅ | ❌ | ❌ |
| Edit equipment | ✅ | ✅ | Limited | ❌ |
| Delete equipment | ✅ | ✅ | ❌ | ❌ |
| Create tasks | ✅ | ✅ | Request only | ❌ |
| Assign tasks | ✅ | ✅ | ❌ | ❌ |
| Complete tasks | ✅ | ✅ | ✅ (assigned) | ❌ |
| View sensitive docs | ✅ | Configurable | ❌ | ❌ |
| Configure alerts | ✅ | Limited | ❌ | ❌ |
| Access analytics | ✅ | ✅ | Limited | Limited |
| Export data | ✅ | ✅ | ❌ | ❌ |
| User management | ✅ | ❌ | ❌ | ❌ |

---

## 5. Technical Architecture

### 5.1 System Architecture

**Platform Type**: Cloud-based SaaS (Software as a Service)

**Architecture Pattern**: Multi-tier web application
- Presentation Layer (Web/Mobile UI)
- Application Layer (Business logic, API)
- Data Layer (Database, file storage)

**Deployment**: Cloud-hosted (AWS/Azure/GCP)

### 5.2 Technology Stack Recommendations

#### Frontend
- **Web Application**: React.js or Vue.js
- **Mobile Application**: React Native or Flutter (for cross-platform iOS/Android)
- **UI Framework**: UI Shadcn 
- **State Management**: Redux or Vuex
- **PWA Support**: For offline capabilities

#### Backend
- **API Framework**: Node.js (Express/NestJS) or Python (Django/FastAPI)
- **API Style**: RESTful API with GraphQL consideration for complex queries
- **Authentication**: JWT tokens with refresh token rotation
- **File Storage**: AWS S3, Azure Blob Storage, or similar
- **Background Jobs**: Bull Queue (Node.js) or Celery (Python) for async tasks

#### Database
- **Primary Database**: PostgreSQL (relational data)
- **Document Storage**: MongoDB or PostgreSQL JSONB (for flexible fields)
- **Cache Layer**: Redis (for session management, caching)
- **Search Engine**: Elasticsearch (for advanced search features)

#### Infrastructure
- **Cloud Provider**: AWS, Azure, or Google Cloud Platform
- **Containerization**: Docker
- **Orchestration**: Kubernetes (for scalability)
- **CDN**: CloudFront, Azure CDN, or Cloudflare
- **Monitoring**: Datadog, New Relic, or Prometheus/Grafana

#### Security
- **Encryption**: TLS 1.3 for data in transit
- **Data at rest**: AES-256 encryption
- **Authentication**: OAuth 2.0 / SAML for enterprise SSO
- **Compliance**: SOC 2, ISO 27001 standards

### 5.3 Database Schema Overview

**Core Tables**:
1. Users
2. Equipment
3. TechnicalSheets
4. Documents
5. EquipmentCatalogue
6. Categories
7. Families
8. EquipmentAssignments
9. EquipmentLocations
10. MaintenanceTasks
11. Checklists
12. ChecklistItems
13. TaskChecklists
14. ChecklistResponses
15. Attachments
16. Signatures
17. InterventionReports
18. AlertRules
19. Notifications
20. Reminders
21. Dashboards
22. MetricSnapshots

### 5.4 API Design

#### API Endpoints Structure

**Equipment Management**
```
GET    /api/v1/equipment
POST   /api/v1/equipment
GET    /api/v1/equipment/:id
PUT    /api/v1/equipment/:id
DELETE /api/v1/equipment/:id
GET    /api/v1/equipment/:id/history
GET    /api/v1/equipment/:id/documents
POST   /api/v1/equipment/:id/documents
GET    /api/v1/equipment/:id/maintenance-tasks
```

**Maintenance Tasks**
```
GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/:id
PUT    /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
POST   /api/v1/tasks/:id/complete
GET    /api/v1/tasks/:id/checklist
POST   /api/v1/tasks/:id/checklist/responses
```

**Checklists**
```
GET    /api/v1/checklists
POST   /api/v1/checklists
GET    /api/v1/checklists/:id
PUT    /api/v1/checklists/:id
DELETE /api/v1/checklists/:id
```

**Reports**
```
GET    /api/v1/reports
POST   /api/v1/reports/generate
GET    /api/v1/reports/:id/pdf
```

**Analytics**
```
GET    /api/v1/analytics/dashboards
GET    /api/v1/analytics/metrics
POST   /api/v1/analytics/custom-query
```

### 5.5 Integration Capabilities

#### External System Integration
- **ERP Systems**: SAP, Oracle, Microsoft Dynamics
- **CMMS Systems**: Export/import compatibility
- **Project Management**: Integration with project timelines
- **Inventory Systems**: Sync equipment with inventory modules
- **HR Systems**: User and team data synchronization

#### Integration Methods
- REST API with API keys
- Webhooks for real-time notifications
- File-based imports/exports (CSV, XML)
- OAuth 2.0 for third-party app authorization




## 7. User Interface Design Guidelines

### 7.1 Design Principles

1. **Mobile-First**: Design for mobile devices first, scale up for desktop
2. **Intuitive Navigation**: Maximum 3 taps to reach any feature
3. **Offline-Capable**: Core features work without internet connection
4. **Quick Actions**: Common tasks accessible via shortcuts
5. **Visual Hierarchy**: Clear information architecture with visual cues
6. **Accessibility**: WCAG 2.1 AA compliance

### 7.2 Key User Flows

#### Flow 1: Equipment Registration
1. Navigate to Equipment → Add New
2. Select from catalogue (Premium) or create custom
3. Fill in required fields (name, status, location)
4. Add optional details (technical specs, documents)
5. Assign to project/user (optional)
6. Save and generate QR code

#### Flow 2: Create Maintenance Task
1. Navigate to Maintenance → New Task
2. Select equipment (via scan or search)
3. Choose task type (preventive/corrective)
4. Select or create checklist
5. Assign to technician
6. Set due date and priority
7. Save task (send notification)

#### Flow 3: Complete Maintenance Task
1. Receive notification or view task list
2. Open task details
3. Review checklist items
4. Complete each item (answer questions, take photos)
5. Capture signatures (operator, supervisor, client)
6. Submit checklist
7. Auto-generate PDF report
8. Mark task as complete

#### Flow 4: Equipment Search & Filter
1. Navigate to Equipment list
2. Apply filters (status, location, project, custom fields)
3. Sort by relevant criteria
4. View equipment details
5. Perform actions (edit, assign, create task)

### 7.3 Screen Mockup Requirements

**Required Screens**:
1. Dashboard (overview with KPIs)
2. Equipment List with filters
3. Equipment Detail view
4. Equipment Creation/Edit form
5. Maintenance Task List
6. Task Detail with checklist
7. Checklist completion interface
8. Photo capture with annotation
9. Signature capture screen
10. Reports list and PDF viewer
11. Analytics dashboard
12. User settings and preferences
13. Notifications center
14. Search results page

### 7.4 Responsive Breakpoints

- **Mobile**: 320px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px - 1439px
- **Large Desktop**: 1440px+

---

## 8. Implementation Phases

### Phase 1: Core Foundation 
**Deliverables**:
- User authentication and authorization
- Equipment registry (CRUD operations)
- Basic technical sheets
- Equipment status management
- Simple document upload/storage
- Basic mobile UI for equipment viewing

**Milestones**:
- User can create account and log in
- User can add/edit/delete equipment
- User can upload documents to equipment
- Mobile app can scan QR codes

### Phase 2: Maintenance Management 
**Deliverables**:
- Maintenance task creation and assignment
- Basic checklist builder
- Checklist completion interface
- Photo capture functionality
- Signature capture
- Task notifications
- Basic reporting (PDF generation)

**Milestones**:
- Technicians can receive and complete tasks
- Checklists can be filled out on mobile
- Reports can be generated and shared
- Basic notification system operational

### Phase 3: Advanced Features 
**Deliverables**:
- Equipment catalogue
- Advanced search
- Recurring maintenance tasks
- Predictive alerts
- Equipment assignment workflows
- Geolocation features
- Enhanced reporting templates
- Analytics dashboards

**Milestones**:
- Catalogue system fully functional
- Automated recurring tasks working
- Analytics providing business insights
- Equipment can be tracked across locations

### Phase 4: Premium Features & Integrations
**Deliverables**:
- Premium checklist features (time counter, auto-validation)
- Sensitive document management
- Custom alert rule engine
- API for third-party integrations
- SSO integration
- Advanced analytics and custom reports
- Multi-site management features

**Milestones**:
- All Premium package features complete
- API documented and available
- SSO integration tested
- Enterprise features operational

### Phase 5: Polish & Optimization (Month 9)
**Deliverables**:
- Performance optimization
- UX refinements based on user testing
- Comprehensive documentation
- Training materials (videos, guides)
- Security audit and fixes
- Load testing and scalability improvements

**Milestones**:
- Application passes security audit
- Performance benchmarks met
- All documentation complete
- Ready for production launch

---


## Conclusion

Siteflow Equipements is positioned as a comprehensive, user-friendly, and mobile-first equipment and maintenance management system designed to reduce downtime, improve operational efficiency, and provide complete visibility into equipment status and maintenance activities.

