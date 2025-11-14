import axios from 'axios';
import type { AuthResponse, ApiResponse, User, Household, WaterUsageLog, Appliance, Alert, Prediction } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),
  getProfile: () => api.get<ApiResponse<{ user: User }>>('/auth/profile'),
  updateProfile: (data: Partial<User>) => api.put<ApiResponse<{ user: User }>>('/auth/profile', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

export const householdApi = {
  create: (data: Partial<Household>) => api.post<ApiResponse<{ household: Household }>>('/households', data),
  getAll: () => api.get<ApiResponse<{ households: Household[] }>>('/households'),
  getById: (id: string) => api.get<ApiResponse<{ household: Household }>>(`/households/${id}`),
  update: (id: string, data: Partial<Household>) => api.put<ApiResponse<{ household: Household }>>(`/households/${id}`, data),
  delete: (id: string) => api.delete(`/households/${id}`),
  addMember: (id: string, email: string) => api.post(`/households/${id}/members`, { email }),
  removeMember: (id: string, memberId: string) => api.delete(`/households/${id}/members/${memberId}`),
};

export const waterUsageApi = {
  log: (data: Partial<WaterUsageLog>) => api.post('/water-usage/log', data),
  getLogs: (householdId: string, params?: any) => api.get<ApiResponse<{ logs: WaterUsageLog[] }>>(`/water-usage/${householdId}`, { params }),
  getStats: (householdId: string, params?: any) => api.get(`/water-usage/${householdId}/stats`, { params }),
  getTrend: (householdId: string, params?: any) => api.get(`/water-usage/${householdId}/trend`, { params }),
  delete: (id: string) => api.delete(`/water-usage/${id}`),
};

export const applianceApi = {
  create: (data: Partial<Appliance>) => api.post<ApiResponse<{ appliance: Appliance }>>('/appliances', data),
  getByHousehold: (householdId: string, params?: any) =>
    api.get<ApiResponse<{ appliances: Appliance[] }>>(`/appliances/household/${householdId}`, { params }),
  getById: (id: string) => api.get<ApiResponse<{ appliance: Appliance }>>(`/appliances/${id}`),
  update: (id: string, data: Partial<Appliance>) => api.put<ApiResponse<{ appliance: Appliance }>>(`/appliances/${id}`, data),
  delete: (id: string) => api.delete(`/appliances/${id}`),
  toggleActive: (id: string) => api.patch(`/appliances/${id}/toggle`),
  updateSchedule: (id: string, schedule: any) => api.put(`/appliances/${id}/schedule`, { schedule }),
};

export const aiApi = {
  predictUsage: (householdId: string, period: 'daily' | 'weekly' | 'monthly') =>
    api.post(`/ai/${householdId}/predict`, { period }),
  getBillEstimate: (householdId: string, ratePerLiter?: number) =>
    api.post(`/ai/${householdId}/bill-estimate`, { ratePerLiter }),
  getRecommendations: (householdId: string) => api.get(`/ai/${householdId}/recommendations`),
  getPredictions: (householdId: string, params?: any) =>
    api.get<ApiResponse<{ predictions: Prediction[] }>>(`/ai/${householdId}/predictions`, { params }),
  updateActual: (id: string, actualValue: number) => api.put(`/ai/predictions/${id}/actual`, { actualValue }),
};

export const alertApi = {
  getByHousehold: (householdId: string, params?: any) =>
    api.get<ApiResponse<{ alerts: Alert[] }>>(`/alerts/household/${householdId}`, { params }),
  getStats: (householdId: string) => api.get(`/alerts/household/${householdId}/stats`),
  getById: (id: string) => api.get<ApiResponse<{ alert: Alert }>>(`/alerts/${id}`),
  markAsRead: (id: string) => api.patch(`/alerts/${id}/read`),
  markMultipleAsRead: (alertIds: string[]) => api.patch('/alerts/read/multiple', { alertIds }),
  resolve: (id: string) => api.patch(`/alerts/${id}/resolve`),
  delete: (id: string) => api.delete(`/alerts/${id}`),
};

export default api;
