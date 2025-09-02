// services/adminService.js - UPDATED VERSION
import axios from 'axios';
import { getToken, logout } from './auth';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor using centralized auth
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    console.log('🔄 Request Interceptor - Token found:', token ? 'Yes' : 'No');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Authorization header set');
    } else {
      console.log('❌ No token available for request');
      // Redirect to login if no token
      logout();
      return Promise.reject(new Error('No authentication token found'));
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ Response error:', error.response?.status, error.config?.url);
    console.error('Error message:', error.response?.data?.message);

    // Handle token issues
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log('🔐 Token issue detected, redirecting to login');
      logout();
    }

    return Promise.reject(error);
  }
);

export const adminService = {
  // Get admin dashboard stats
  getDashboardStats: async () => {
    console.log('📊 Fetching dashboard stats...');
    const response = await api.get('/admin/dashboard/stats');
    return response.data;
  },

  updateProfile: async (profileData) => {
    console.log('📝 Updating profile with data:', profileData);
    const response = await api.put('/admin/profile', profileData);
    return response.data;
  },

  // Update admin password
  updatePassword: async (passwordData) => {
    const response = await api.put('/admin/change-password', passwordData);
    return response.data;
  },

  // Get all users with query parameters
  getAllUsers: async (queryParams = {}) => {
    const response = await api.get('/admin/users', { 
      params: {
        page: queryParams.page || 1,
        limit: queryParams.limit || 100,
        search: queryParams.search || '',
        role: queryParams.role || 'all',
        sortBy: queryParams.sortBy || 'name',
        sortOrder: queryParams.sortOrder || 'ASC'
      }
    });
    return response.data;
  },

  // Get all stores (for admin)
  getAllStores: async (queryParams = {}) => {
    const response = await api.get('/admin/stores', { params: queryParams });
    return response.data;
  },

  // Create user (admin only)
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  // Create store (admin only)
  createStore: async (storeData) => {
    const response = await api.post('/admin/stores', storeData);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Delete store
  deleteStore: async (storeId) => {
    const response = await api.delete(`/admin/stores/${storeId}`);
    return response.data;
  }
};