import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  User,
  UserCreate,
  UserUpdate,
  LoginCredentials,
  AuthTokens,
  Equipment,
  PaginatedResponse,
  MaintenanceTask,
  Category,
  Family,
  DashboardStats,
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
                refresh_token: refreshToken,
              });

              localStorage.setItem('access_token', data.access_token);
              localStorage.setItem('refresh_token', data.refresh_token);

              originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const { data } = await this.client.post('/api/v1/auth/login', credentials);
    return data;
  }

  async register(userData: any): Promise<User> {
    const { data } = await this.client.post('/api/v1/auth/register', userData);
    return data;
  }

  async getCurrentUser(): Promise<User> {
    const { data } = await this.client.get('/api/v1/auth/me');
    return data;
  }

  // User management endpoints
  async getUsers(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    role?: string;
  }): Promise<PaginatedResponse<User>> {
    const { data } = await this.client.get('/api/v1/users', { params });
    return data;
  }

  async getUserById(id: string): Promise<User> {
    const { data } = await this.client.get(`/api/v1/users/${id}`);
    return data;
  }

  async createUser(userData: UserCreate): Promise<User> {
    const { data } = await this.client.post('/api/v1/users', userData);
    return data;
  }

  async updateUser(id: string, userData: UserUpdate): Promise<User> {
    const { data } = await this.client.put(`/api/v1/users/${id}`, userData);
    return data;
  }

  async toggleUserActive(id: string): Promise<User> {
    const { data } = await this.client.patch(`/api/v1/users/${id}/toggle-active`);
    return data;
  }

  // Equipment endpoints
  async getEquipment(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    category_id?: string;
    family_id?: string;
  }): Promise<PaginatedResponse<Equipment>> {
    const { data } = await this.client.get('/api/v1/equipment', { params });
    return data;
  }

  async getEquipmentById(id: string): Promise<Equipment> {
    const { data } = await this.client.get(`/api/v1/equipment/${id}`);
    return data;
  }

  async createEquipment(equipment: Partial<Equipment>): Promise<Equipment> {
    const { data } = await this.client.post('/api/v1/equipment', equipment);
    return data;
  }

  async updateEquipment(id: string, equipment: Partial<Equipment>): Promise<Equipment> {
    const { data } = await this.client.put(`/api/v1/equipment/${id}`, equipment);
    return data;
  }

  async deleteEquipment(id: string): Promise<void> {
    await this.client.delete(`/api/v1/equipment/${id}`);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const { data } = await this.client.get('/api/v1/equipment/categories');
    return data;
  }

  async createCategory(category: Partial<Category>): Promise<Category> {
    const { data } = await this.client.post('/api/v1/equipment/categories', category);
    return data;
  }

  async updateCategory(id: string, category: Partial<Category>): Promise<Category> {
    const { data } = await this.client.put(`/api/v1/equipment/categories/${id}`, category);
    return data;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.client.delete(`/api/v1/equipment/categories/${id}`);
  }

  // Families
  async getFamilies(): Promise<Family[]> {
    const { data } = await this.client.get('/api/v1/equipment/families');
    return data;
  }

  async createFamily(family: Partial<Family>): Promise<Family> {
    const { data } = await this.client.post('/api/v1/equipment/families', family);
    return data;
  }

  async updateFamily(id: string, family: Partial<Family>): Promise<Family> {
    const { data } = await this.client.put(`/api/v1/equipment/families/${id}`, family);
    return data;
  }

  async deleteFamily(id: string): Promise<void> {
    await this.client.delete(`/api/v1/equipment/families/${id}`);
  }

  // Tasks endpoints
  async getTasks(params?: {
    page?: number;
    page_size?: number;
    status?: string;
    assigned_to?: string;
    equipment_id?: string;
  }): Promise<PaginatedResponse<MaintenanceTask>> {
    const { data } = await this.client.get('/api/v1/tasks', { params });
    return data;
  }

  async getTaskById(id: string): Promise<MaintenanceTask> {
    const { data } = await this.client.get(`/api/v1/tasks/${id}`);
    return data;
  }

  async createTask(task: Partial<MaintenanceTask>): Promise<MaintenanceTask> {
    const { data } = await this.client.post('/api/v1/tasks', task);
    return data;
  }

  async updateTask(id: string, task: Partial<MaintenanceTask>): Promise<MaintenanceTask> {
    const { data } = await this.client.put(`/api/v1/tasks/${id}`, task);
    return data;
  }

  async completeTask(id: string): Promise<MaintenanceTask> {
    const { data } = await this.client.post(`/api/v1/tasks/${id}/complete`);
    return data;
  }

  async deleteTask(id: string): Promise<void> {
    await this.client.delete(`/api/v1/tasks/${id}`);
  }

  async getTaskStatistics(): Promise<any> {
    const { data } = await this.client.get('/api/v1/tasks/statistics');
    return data;
  }

  // Dashboard endpoints
  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await this.client.get('/api/v1/dashboard/stats');
    return data;
  }

  // Document endpoints
  async uploadDocument(
    equipmentId: string,
    file: File,
    metadata: {
      document_type?: string;
      description?: string;
      is_sensitive?: boolean;
      validity_date?: string;
      tags?: string;
    }
  ): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata.document_type) formData.append('document_type', metadata.document_type);
    if (metadata.description) formData.append('description', metadata.description);
    if (metadata.is_sensitive !== undefined) formData.append('is_sensitive', String(metadata.is_sensitive));
    if (metadata.validity_date) formData.append('validity_date', metadata.validity_date);
    if (metadata.tags) formData.append('tags', metadata.tags);

    const { data } = await this.client.post(
      `/api/v1/equipment/${equipmentId}/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  }

  async getDocuments(equipmentId: string): Promise<any> {
    const { data } = await this.client.get(`/api/v1/equipment/${equipmentId}/documents`);
    return data;
  }

  async deleteDocument(equipmentId: string, documentId: string): Promise<void> {
    await this.client.delete(`/api/v1/equipment/${equipmentId}/documents/${documentId}`);
  }

  async updateDocument(
    equipmentId: string,
    documentId: string,
    metadata: {
      document_type?: string;
      description?: string;
      is_sensitive?: boolean;
      validity_date?: string;
      tags?: string;
    }
  ): Promise<any> {
    const { data } = await this.client.put(
      `/api/v1/equipment/${equipmentId}/documents/${documentId}`,
      metadata
    );
    return data;
  }

  // Settings endpoints
  async getStatusDefinitions(): Promise<any[]> {
    const { data } = await this.client.get('/api/v1/settings/statuses');
    return data;
  }

  async createStatusDefinition(statusData: any): Promise<any> {
    const { data } = await this.client.post('/api/v1/settings/statuses', statusData);
    return data;
  }

  async updateStatusDefinition(id: string, statusData: any): Promise<any> {
    const { data} = await this.client.put(`/api/v1/settings/statuses/${id}`, statusData);
    return data;
  }

  async deleteStatusDefinition(id: string): Promise<void> {
    await this.client.delete(`/api/v1/settings/statuses/${id}`);
  }

  // Equipment Dependencies endpoints
  async getDependencies(equipmentId: string): Promise<any> {
    const { data } = await this.client.get(`/api/v1/equipment/${equipmentId}/dependencies`);
    return data;
  }

  async addDependency(
    equipmentId: string,
    dependencyData: {
      child_equipment_id: string;
      dependency_type?: string;
      quantity?: string;
      notes?: string;
    }
  ): Promise<any> {
    const { data } = await this.client.post(
      `/api/v1/equipment/${equipmentId}/dependencies`,
      dependencyData
    );
    return data;
  }

  async updateDependency(
    equipmentId: string,
    dependencyId: string,
    dependencyData: {
      dependency_type?: string;
      quantity?: string;
      notes?: string;
    }
  ): Promise<any> {
    const { data } = await this.client.put(
      `/api/v1/equipment/${equipmentId}/dependencies/${dependencyId}`,
      dependencyData
    );
    return data;
  }

  async deleteDependency(equipmentId: string, dependencyId: string): Promise<void> {
    await this.client.delete(`/api/v1/equipment/${equipmentId}/dependencies/${dependencyId}`);
  }
}

export const api = new ApiService();


