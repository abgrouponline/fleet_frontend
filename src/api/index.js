import apiClient from './client'

// Auth API
export const authAPI = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  getCurrentUser: () => apiClient.get('/auth/me'),
  changePassword: (currentPassword, newPassword) => 
    apiClient.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword }),
}

// Assets API
export const assetsAPI = {
  getAll: (params) => apiClient.get('/assets', { params }),
  getOne: (id) => apiClient.get(`/assets/${id}`),
  create: (data) => apiClient.post('/assets', data),
  update: (id, data) => apiClient.put(`/assets/${id}`, data),
  delete: (id) => apiClient.delete(`/assets/${id}`),
  getStats: () => apiClient.get('/assets/stats'),
  getMetadata: () => apiClient.get('/assets/new').then(res => res.data),
}

// Job Cards API
export const jobCardsAPI = {
  getAll: (params) => apiClient.get('/job-cards', { params }),
  getOne: (id) => apiClient.get(`/job-cards/${id}`),
  create: (data) => apiClient.post('/job-cards', data),
  update: (id, data) => apiClient.put(`/job-cards/${id}`, data),
  addLabor: (id, data) => apiClient.post(`/job-cards/${id}/labor`, data),
  addParts: (id, data) => apiClient.post(`/job-cards/${id}/parts`, data),
  getStats: () => apiClient.get('/job-cards/stats'),
  getMetadata: () => apiClient.get('/job-cards/new').then(res => res.data),
}

// Maintenance API
export const maintenanceAPI = {
  getAll: (params) => apiClient.get('/maintenance', { params }),
  getOne: (id) => apiClient.get(`/maintenance/${id}`),
  getDueSoon: (days) => apiClient.get('/maintenance/due-soon', { params: { days } }),
  create: (data) => apiClient.post('/maintenance', data),
  update: (id, data) => apiClient.put(`/maintenance/${id}`, data),
  delete: (id) => apiClient.delete(`/maintenance/${id}`),
}

// Parts API
export const partsAPI = {
  getAll: (params) => apiClient.get('/parts', { params }),
  getOne: (id) => apiClient.get(`/parts/${id}`),
  getLowStock: () => apiClient.get('/parts/low-stock'),
  create: (data) => apiClient.post('/parts', data),
  update: (id, data) => apiClient.put(`/parts/${id}`, data),
  adjustStock: (id, adjustment) => apiClient.post(`/parts/${id}/adjust-stock`, { adjustment }),
}

// Workshops API
export const workshopsAPI = {
  getAll: () => apiClient.get('/workshops'),
  getOne: (id) => apiClient.get(`/workshops/${id}`),
  create: (data) => apiClient.post('/workshops', data),
  update: (id, data) => apiClient.put(`/workshops/${id}`, data),
}

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiClient.get('/dashboard/stats'),
  getRecentActivity: () => apiClient.get('/dashboard/recent-activity'),
}

// Audit API
export const auditAPI = {
  getAll: (params) => apiClient.get('/audit', { params }),
  getEntityAudit: (entityType, entityId) => apiClient.get(`/audit/entity/${entityType}/${entityId}`),
}

