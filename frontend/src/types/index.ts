// User types
export enum UserRole {
  ADMINISTRATOR = 'ADMINISTRATOR',
  MANAGER = 'MANAGER',
  TECHNICIAN = 'TECHNICIAN',
  VIEWER = 'VIEWER',
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface UserCreate {
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  password: string;
  role: UserRole;
}

export interface UserUpdate {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: UserRole;
  is_active?: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// Equipment types
export enum EquipmentStatus {
  RENTAL = 'RENTAL',
  IN_USE = 'IN_USE',
  AWAITING_INSPECTION = 'AWAITING_INSPECTION',
  AVAILABLE = 'AVAILABLE',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
  IN_MAINTENANCE = 'IN_MAINTENANCE',
}

export interface Equipment {
  id: string;
  name: string;
  description?: string;
  status: EquipmentStatus;
  external_code?: string;
  internal_code?: string;
  qr_code?: string;
  custom_fields?: Record<string, any>;
  parent_equipment_id?: string;
  category_id?: string;
  family_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  category?: Category;
  family?: Family;
  technical_sheet?: TechnicalSheet;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface Family {
  id: string;
  name: string;
  custom_code?: string;
  description?: string;
  created_at: string;
}

export interface TechnicalSheet {
  id: string;
  equipment_id: string;
  specifications?: Record<string, any>;
  manufacturer?: string;
  model?: string;
  serial_number?: string;
  purchase_date?: string;
  warranty_expiry?: string;
  purchase_price?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Task types
export enum TaskType {
  PREVENTIVE = 'PREVENTIVE',
  CORRECTIVE = 'CORRECTIVE',
  CALIBRATION = 'CALIBRATION',
  REPAIR = 'REPAIR',
  INSPECTION = 'INSPECTION',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface MaintenanceTask {
  id: string;
  equipment_id: string;
  task_type: TaskType;
  title: string;
  description?: string;
  assigned_to?: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date?: string;
  completed_at?: string;
  is_recurring: boolean;
  recurrence_pattern?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Document types
export enum DocumentType {
  MANUAL = 'MANUAL',
  CERTIFICATION = 'CERTIFICATION',
  WARRANTY = 'WARRANTY',
  PHOTO = 'PHOTO',
  INSPECTION_REPORT = 'INSPECTION_REPORT',
  OTHER = 'OTHER',
}

export interface Document {
  id: string;
  equipment_id: string;
  document_type: DocumentType;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
  version: number;
  is_sensitive: boolean;
  validity_date?: string;
  description?: string;
  tags?: string;
  uploaded_by?: string;
  uploaded_at: string;
  updated_at: string;
}

// Pagination types
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

// Dashboard types
export interface DashboardStats {
  total_equipment: number;
  pending_tasks: number;
  in_maintenance: number;
  overdue_tasks: number;
  equipment_by_status: Record<string, number>;
  tasks_by_status: Record<string, number>;
}

// Equipment Dependency types
export interface EquipmentSummary {
  id: string;
  name: string;
  internal_code?: string;
  external_code?: string;
  status: EquipmentStatus;
}

export interface EquipmentDependency {
  id: string;
  parent_equipment_id: string;
  child_equipment_id: string;
  dependency_type?: string;
  quantity?: string;
  notes?: string;
  created_by?: string;
  created_at: string;
  parent?: EquipmentSummary;
  child?: EquipmentSummary;
}

export interface EquipmentDependencyCreate {
  child_equipment_id: string;
  dependency_type?: string;
  quantity?: string;
  notes?: string;
}

export interface EquipmentDependencyUpdate {
  dependency_type?: string;
  quantity?: string;
  notes?: string;
}

export interface EquipmentDependenciesResponse {
  parents: EquipmentDependency[];
  children: EquipmentDependency[];
}


