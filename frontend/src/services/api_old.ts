// // src/services/api.ts
// import axios, { AxiosResponse } from 'axios';


// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';


// // Helper function to convert job_id to string
// const convertJobId = (obj: any): any => {
//   if (obj && typeof obj === 'object') {
//     if (obj.job_id !== undefined && obj.job_id !== null) {
//       obj.job_id = String(obj.job_id);
//     }
    
//     if (Array.isArray(obj.jobs)) {
//       obj.jobs = obj.jobs.map((job: any) => ({
//         ...job,
//         job_id: job.job_id ? String(job.job_id) : job.job_id
//       }));
//     }
    
//     if (Array.isArray(obj)) {
//       return obj.map((item: any) => ({
//         ...item,
//         job_id: item.job_id ? String(item.job_id) : item.job_id
//       }));
//     }
//   }
//   return obj;
// };


// // Create axios instance
// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
//   // ✅ Fixed transformResponse
//   transformResponse: [
//     // First, parse JSON (default behavior)
//     function (data: any) {
//       if (typeof data === 'string') {
//         try {
//           return JSON.parse(data);
//         } catch (e) {
//           return data;
//         }
//       }
//       return data;
//     },
//     // Then, convert job_id to string
//     convertJobId
//   ]
// });


// // Request interceptor to add auth token
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
    
//     if (config.url && (config.url.includes('/auth/login') || config.url.includes('/auth/signup'))) {
//       return config;
//     }
    
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );


// // Response interceptor for error handling
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       const currentPath = window.location.pathname;
//       if (currentPath !== '/login') {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         window.location.href = '/login';
//       }
//     }
//     return Promise.reject(error);
//   }
// );


// // Auth API
// export const authAPI = {
//   login: (email: string, password: string) => 
//     api.post('/auth/login', { email, password }),
//   signup: (data: { username: string; email: string; password: string }) => 
//     api.post('/auth/signup', data),
// };

// // Manager API
// export const managerAPI = {
//   getTeamStats: () => api.get('/manager/team-stats'),
//   getPendingLeads: () => api.get('/manager/pending-leads'),
//   assignLead: (job_id: string, rep_id: number) =>
//     api.post('/manager/assign-lead', { job_id, rep_id }),
// };

// // export const managerAPI = {
// //   getTeamStats: () => api.get('/manager/team-stats'),
// //   getPendingLeads: () => api.get('/manager/pending-leads'),
// //   assignLead: (jobId, repId) =>
// //     api.post('/manager/assign-lead', { job_id: jobId, rep_id: repId }),
// //   getTeamKeywords: () => api.get('/manager/team-keywords'),
// //   assignKeywords: (repId, keywordIds) =>
// //     api.post('/manager/assign-keywords', { rep_id: repId, keyword_ids: keywordIds }),
// // };
// export const managerKeywordsAPI = {
//   getAll: () => api.get('/keywords/all'),
//   create: (data) => api.post('/keywords/global', data),
//   delete: (keywordId: number) => api.delete(`/keywords/global/${keywordId}`),
// };


// // Jobs API (called "Leads" in the new UI)
// export const jobsAPI = {
//   getMyJobs: (page = 1, pageSize = 10) => 
//     api.get(`/jobs/my-jobs?page=${page}&page_size=${pageSize}`),
  
//   getJobById: (jobId: string) => 
//     api.get(`/jobs/${String(jobId)}`),
  
//   search: (keywords: string, page = 1, pageSize = 10) => 
//     api.get(`/jobs/search?keywords=${encodeURIComponent(keywords)}&page=${page}&page_size=${pageSize}`),
  
//   // ✅ NEW: Search by job title (only searches user's accessible jobs)
//   searchByTitle: (query: string, page = 1, pageSize = 20) => 
//     api.get(`/jobs/search-title?query=${encodeURIComponent(query)}&page=${page}&page_size=${pageSize}`),
  
//   updateStatus: (jobId: string, status: string, reason: string | null = null) => 
//     api.put(`/jobs/${String(jobId)}/status`, { status, reason }),
  
//   getStats: () => 
//     api.get('/jobs/stats'),
// };


// // Keywords API
// export const keywordsAPI = {
//   getAll: () => api.get('/keywords'),
//   create: (data: { keyword: string }) => api.post('/keywords', data),
//   update: (keywordId: number, data: { keyword: string }) => 
//     api.put(`/keywords/${keywordId}`, data),
//   delete: (keywordId: number) => api.delete(`/keywords/${keywordId}`),
// };






// // Recipients API
// export const recipientsAPI = {
//   getAll: () => api.get('/recipients'),
//   create: (data: { email: string }) => api.post('/recipients', data),
//   update: (recipientId: number, data: { email: string }) => 
//     api.put(`/recipients/${recipientId}`, data),
//   delete: (recipientId: number) => api.delete(`/recipients/${recipientId}`),
// };


// export default api;


// new code starts here 
// src/services/api.ts




import axios, { AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Helper function to convert job_id to string
const convertJobId = (obj: any): any => {
  if (obj && typeof obj === 'object') {
    if (obj.job_id !== undefined && obj.job_id !== null) {
      obj.job_id = String(obj.job_id);
    }

    if (Array.isArray(obj.jobs)) {
      obj.jobs = obj.jobs.map((job: any) => ({
        ...job,
        job_id: job.job_id ? String(job.job_id) : job.job_id,
      }));
    }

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
  (config) => {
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
  (error) => Promise.reject(error),
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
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
// export const managerAPI = {
//   getTeamStats: () => api.get('/manager/team-stats'),
//   getPendingLeads: () => api.get('/manager/pending-leads'),
//   assignLead: (job_id: string, rep_id: number) =>
//     api.post('/manager/assign-lead', { job_id, rep_id }),

// export const managerAPI = {
//   getTeamStats: () => api.get('/manager/team-stats'),
//   getPendingLeads: () => api.get('/manager/pending-leads'),
//   assignLead: (job_id, rep_id) =>
//     api.post('/manager/assign-lead', { job_id, rep_id }),
  
//   // NEW: for keywords page
//   getTeamKeywords: () => api.get('/manager/team-keywords'),
//   assignKeywords: (rep_id, keyword_ids) =>
//     api.post('/manager/assign-keywords', { rep_id, keyword_ids }),

export const managerAPI = {
  getTeamStats: () => api.get('/manager/team-stats'),
  getPendingLeads: () => api.get('/manager/pending-leads'),
  
  // Updated assign/unassign
  assignLead: (job_id, rep_id) =>
    api.post('/manager/assign-lead', { job_id, rep_id }),
  
  unassignLead: (job_id) =>
    api.post('/manager/assign-lead', { job_id, rep_id: null }),
  
  getTeamKeywords: () => api.get('/manager/team-keywords'),
  assignKeywords: (rep_id, keyword_ids) =>
    api.post('/manager/assign-keywords', { rep_id, keyword_ids }),





// export const managerAPI = {
//   // existing entries...
//   getTeamKeywords: () => api.get('/manager/team-keywords'),
//   assignKeywords: (repId: number, keywordIds: number[]) =>
//     api.post('/manager/assign-keywords', { rep_id: repId, keyword_ids: keywordIds }),

//   sendMailsForKeyword: (data: {
//     keyword_id: number;
//     subject: string;
//     body: string;
//     recipient_ids?: number[];
//   }) => api.post('/manager/send-mails-for-keyword', data),
// };


    // for keywords page
    getTeamKeywords: () => api.get('/manager/team-keywords'),
    assignKeywords: (repId: number, keywordIds: number[]) =>
      api.post('/manager/assign-keywords', {
        rep_id: repId,
        keyword_ids: keywordIds,
      }),
    };
  


// Manager-side global keywords API
export const managerKeywordsAPI = {
  getAll: () => api.get('/keywords/all'),
  create: (data: { keyword: string }) => api.post('/keywords/global', data),
  delete: (keywordId: number) => api.delete(`/keywords/global/${keywordId}`),
};

// Jobs API (called "Leads" in the new UI)
export const jobsAPI = {
  getMyJobs: (page = 1, pageSize = 10) =>
    api.get(`/jobs/my-jobs?page=${page}&page_size=${pageSize}`),

  getJobById: (jobId: string) => api.get(`/jobs/${String(jobId)}`),

  search: (keywords: string, page = 1, pageSize = 10) =>
    api.get(
      `/jobs/search?keywords=${encodeURIComponent(
        keywords,
      )}&page=${page}&page_size=${pageSize}`,
    ),

  searchByTitle: (query: string, page = 1, pageSize = 20) =>
    api.get(
      `/jobs/search-title?query=${encodeURIComponent(
        query,
      )}&page=${page}&page_size=${pageSize}`,
    ),

  updateStatus: (jobId: string, status: string, reason: string | null = null) =>
    api.put(`/jobs/${String(jobId)}/status`, { status, reason }),

  getStats: () => api.get('/jobs/stats'),
};

// Rep-scoped Keywords API (for rep’s own keywords)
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

export const allLeadsAPI = {
  getAllLeads: (params) => api.get('/all-leads', { params }),
  getStats: () => api.get('/all-leads/stats'),
};

// At the end of your api file, add:

export const profileAPI = {
  getMyProfile: () => api.get('/profile/me'),
  updateMyProfile: (data) => api.put('/profile/me', data),
};

export default api;
