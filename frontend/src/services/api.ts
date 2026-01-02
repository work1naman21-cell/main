// src/services/api.ts
import axios, { AxiosResponse } from 'axios';
import { BASE_PATH } from '../constants/paths';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Helper function to convert job_id to string
const convertJobId = (obj: any): any => {
  if (obj && typeof obj === 'object') {
    if (obj.job_id !== undefined && obj.job_id !== null) {
      obj.job_id = String(obj.job_id);
    }

    // Handle jobs array
    if (Array.isArray(obj.jobs)) {
      obj.jobs = obj.jobs.map((job: any) => ({
        ...job,
        job_id: job.job_id ? String(job.job_id) : job.job_id,
      }));
    }

    // ✅ Handle leads array (from /all-leads endpoint)
    if (Array.isArray(obj.leads)) {
      obj.leads = obj.leads.map((lead: any) => ({
        ...lead,
        job_id: lead.job_id ? String(lead.job_id) : lead.job_id,
      }));
    }

    // Handle direct arrays
    if (Array.isArray(obj)) {
      return obj.map((item: any) => ({
        ...item,
        job_id: item.job_id ? String(item.job_id) : item.job_id,
      }));
    }
  }
  return obj;
};

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  transformResponse: [
    function (data: any) {
      if (typeof data === 'string') {
        try {
          return JSON.parse(data);
        } catch (e) {
          return data;
        }
      }
      return data;
    },
    convertJobId,
  ],
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('token');

    if (
      config.url &&
      (config.url.includes('/auth/login') || config.url.includes('/auth/signup'))
    ) {
      return config;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any) => Promise.reject(error),
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: any) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      const loginPath = `${BASE_PATH}/login`;
      
      if (!currentPath.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = loginPath;
      }
    }
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  signup: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/signup', data),
};

// Manager API
export const managerAPI = {
  // NEW: Aggregated stats with priority-based aggregation
  getStats: () => api.get('/manager/stats'),
  
  getTeamStats: () => api.get('/manager/team-stats'),
  getPendingLeads: (unassignedOnly: boolean = false) =>
    api.get(`/manager/pending-leads?show_unassigned_only=${unassignedOnly}`),
  
  // Updated assign/unassign with proper types
  assignLead: (job_id: number | string, rep_id: number) =>
    api.post('/manager/assign-lead', { job_id, rep_id }),
  
  unassignLead: (job_id: number | string) =>
    api.post('/manager/assign-lead', { job_id, rep_id: null }),
  
  // NEW: Approvals
  getPendingApprovals: () => api.get('/manager/pending-approvals'),
  handleApproval: (data: { job_id: number; rep_id: number; action: 'approve' | 'reject'; reason?: string }) =>
    api.post('/manager/handle-approval', data),
  
  // NEW: Export performance
  exportPerformance: () => api.get('/manager/export-performance'),
  getTeamPerformance: () => api.get('/manager/team-performance'),

  // Keywords management
  getTeamKeywords: () => api.get('/manager/team-keywords'),
  assignKeywords: (rep_id: number, keyword_ids: number[]) =>
    api.post('/manager/assign-keywords', { rep_id, keyword_ids }),
};

// Manager-side global keywords API
export const managerKeywordsAPI = {
  getAll: () => api.get('/keywords/all'),
  create: (data: { keyword: string }) => api.post('/keywords/global', data),
  // ✅ REMOVED: Global keyword deletion endpoint
  // Managers should use /manager/assign-keywords to remove keywords from their reps
  // This only soft-deletes the user_keywords assignment, not the global keyword
  // delete: (keywordId: number) => api.delete(`/keywords/global/${keywordId}`),
};

// Jobs API (called "Leads" in the new UI)
export const jobsAPI = {
  getMyJobs: (page: number = 1, pageSize: number = 10) =>
    api.get(`/jobs/my-jobs?page=${page}&page_size=${pageSize}`),

  getJobById: (jobId: string) => api.get(`/jobs/${String(jobId)}`),

  search: (keywords: string, page: number = 1, pageSize: number = 10) =>
    api.get(
      `/jobs/search?keywords=${encodeURIComponent(keywords)}&page=${page}&page_size=${pageSize}`,
    ),

  searchByTitle: (query: string, page: number = 1, pageSize: number = 20) =>
    api.get(
      `/jobs/search-title?query=${encodeURIComponent(query)}&page=${page}&page_size=${pageSize}`,
    ),

  updateStatus: (jobId: string, status: string, reason: string | null = null) =>
    api.put(`/jobs/${String(jobId)}/status`, { status, reason }),

  getStats: () => api.get('/jobs/stats'),
};

// Rep-scoped Keywords API (for rep's own keywords)
export const keywordsAPI = {
  getAll: () => api.get('/keywords'),
  create: (data: { keyword: string }) => api.post('/keywords', data),
  update: (keywordId: number, data: { keyword: string }) =>
    api.put(`/keywords/${keywordId}`, data),
  delete: (keywordId: number) => api.delete(`/keywords/${keywordId}`),
};

// Recipients API
export const recipientsAPI = {
  getAll: () => api.get('/recipients'),
  create: (data: { email: string }) => api.post('/recipients', data),
  update: (recipientId: number, data: { email: string }) =>
    api.put(`/recipients/${recipientId}`, data),
  delete: (recipientId: number) => api.delete(`/recipients/${recipientId}`),
};

// All Leads API (for admins)
export const allLeadsAPI = {
  getAllLeads: (params: {
    page?: number;
    page_size?: number;
    status?: string;
    rep_id?: number;
    manager_id?: number;
    search?: string;
    assigned_only?: boolean;
    unassigned_only?: boolean;
  }) => api.get('/all-leads', { params }),
  getStats: (params?: {
    manager_id?: number;
    rep_id?: number;
  }) => api.get('/all-leads/stats', { params }),
};


export const approvalsAPI = {
  // Get pending approval requests
  getPending: (params?: { page?: number; page_size?: number; rep_id?: number }) =>
    api.get('/approvals/pending', { params }),

  // Get approval history
  getHistory: (params?: {
    page?: number;
    page_size?: number;
    status_filter?: string;
    rep_id?: number;
  }) => api.get('/approvals/history', { params }),

  // Approve a request
  approve: (requestId: number) => api.post(`/approvals/${requestId}/approve`),

  // Reject a request
  reject: (requestId: number, data?: { manager_feedback?: string }) =>
    api.post(`/approvals/${requestId}/reject`, data),
};




// Profile API
export const profileAPI = {
  getMyProfile: () => api.get('/profile/me'),
  updateMyProfile: (data: { username: string; email: string }) =>
    api.put('/profile/me', data),
};

// Admin API
export const adminAPI = {
  // Managers
  getManagers: () => api.get('/admin/managers'),
  createManager: (data: { email: string; username: string; password: string }) =>
    api.post('/admin/managers', data),
  updateManager: (id: number, data: { email?: string; username?: string; password?: string }) =>
    api.put(`/admin/managers/${id}`, data),
  deleteManager: (id: number) => api.delete(`/admin/managers/${id}`),
  
  // Reps
  getReps: (managerId?: number) => {
    const url = managerId ? `/admin/reps?manager_id=${managerId}` : '/admin/reps';
    return api.get(url);
  },
  createRep: (data: { email: string; username: string; password: string; manager_id: number }) =>
    api.post('/admin/reps', data),
  updateRep: (id: number, data: { email?: string; username?: string; password?: string; manager_id?: number }) =>
    api.put(`/admin/reps/${id}`, data),
  reassignRep: (id: number, managerId: number) =>
    api.patch(`/admin/reps/${id}/reassign`, { manager_id: managerId }),
  
  // Global Keywords (Admin only)
  deleteGlobalKeyword: (keywordId: number) =>
    api.delete(`/keywords/admin/global/${keywordId}`),
};

export default api;
