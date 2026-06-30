const API_URL = 'http://localhost:5000/api';

// Helper for making API requests with JWT token
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const api = {
  // Authentication
  auth: {
    login: (email, password) => 
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),
    getProfile: () => request('/auth/profile'),
    updateProfile: (profileData) =>
      request('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData),
      }),
  },

  // Opportunities
  opportunities: {
    getAll: (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      if (filters.skill) params.append('skill', filters.skill);
      const query = params.toString() ? `?${params.toString()}` : '';
      return request(`/opportunities${query}`);
    },
    getById: (id) => request(`/opportunities/${id}`),
    create: (oppData) =>
      request('/opportunities', {
        method: 'POST',
        body: JSON.stringify(oppData),
      }),
    update: (id, oppData) =>
      request(`/opportunities/${id}`, {
        method: 'PUT',
        body: JSON.stringify(oppData),
      }),
    delete: (id) =>
      request(`/opportunities/${id}`, {
        method: 'DELETE',
      }),
    signUp: (id) =>
      request(`/opportunities/${id}/signup`, {
        method: 'POST',
      }),
    withdraw: (id) =>
      request(`/opportunities/${id}/withdraw`, {
        method: 'POST',
      }),
  },

  // Admin and Hours
  admin: {
    getStats: () => request('/admin/stats'),
    getVolunteers: () => request('/admin/volunteers'),
    logHours: (logData) =>
      request('/admin/hours/log', {
        method: 'POST',
        body: JSON.stringify(logData),
      }),
    getMyHours: () => request('/admin/hours/my'),
    getPendingHours: () => request('/admin/hours/pending'),
    approveHours: (id, adminNotes) =>
      request(`/admin/hours/${id}/approve`, {
        method: 'PUT',
        body: JSON.stringify({ adminNotes }),
      }),
    rejectHours: (id, adminNotes) =>
      request(`/admin/hours/${id}/reject`, {
        method: 'PUT',
        body: JSON.stringify({ adminNotes }),
      }),
  },
};
