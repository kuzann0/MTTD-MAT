import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request deduplication cache (prevent duplicate requests within 300ms)
const requestCache = new Map();
const requestControllers = new Map();
const CACHE_DURATION = 300;

function getCacheKey(method, url) {
  return `${method}:${url}`;
}

function cachedRequest(method, url, config = {}) {
  const key = getCacheKey(method, url);
  const cached = requestCache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.promise;
  }
  
  // Create new AbortController for this request
  const controller = new AbortController();
  requestControllers.set(key, controller);
  
  const promise = api({
    method,
    url,
    ...config,
    signal: controller.signal,
  }).finally(() => {
    requestCache.delete(key);
    requestControllers.delete(key);
  });
  
  requestCache.set(key, { promise, timestamp: Date.now() });
  return promise;
}

// Utility to cancel pending requests
function cancelRequest(method, url) {
  const key = getCacheKey(method, url);
  const controller = requestControllers.get(key);
  if (controller) {
    controller.abort();
    requestControllers.delete(key);
  }
}

// Document endpoints
export const documentAPI = {
  // Upload a document
  upload: async (file, metadata) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('person', metadata.person || '');
    formData.append('subject', metadata.subject || '');
    formData.append('remarks', metadata.remarks || '');
    formData.append('label', metadata.label || 'Pending');
    formData.append('color', metadata.color || '#FF6B6B');

    return api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Get all documents with optional filters
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    if (filters.person) params.append('person', filters.person);
    if (filters.subject) params.append('subject', filters.subject);

    const url = `/documents${params.toString() ? '?' + params : ''}`;
    return cachedRequest('GET', url);
  },

  // Get single document details
  getOne: async (docId) => {
    return cachedRequest('GET', `/documents/${docId}`);
  },

  // Get document edit history
  getHistory: async (docId) => {
    return cachedRequest('GET', `/documents/${docId}/history`);
  },

  // Update document metadata
  update: async (docId, data) => {
    return api.put(`/documents/${docId}`, data);
  },

  // Delete document
  delete: async (docId) => {
    return api.delete(`/documents/${docId}`);
  },

  // Archive document
  archive: async (docId) => {
    return api.post(`/documents/${docId}/archive`);
  },

  // Unarchive document
  unarchive: async (docId) => {
    return api.post(`/documents/${docId}/unarchive`);
  },

  // Get archived documents
  getArchived: async () => {
    return cachedRequest('GET', '/documents/archived');
  },
};

export default api;
