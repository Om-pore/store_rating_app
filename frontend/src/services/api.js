import axios from 'axios';
import { getToken, logout } from './auth';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Token added to request:', config.url);
    } else {
      console.log('❌ No token available for request:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// In your api.js - response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ Response error:', error.response?.status, error.config?.url);
    console.error('Error details:', error.response?.data);

    // Handle token issues more specifically
    if (error.response?.status === 401) {
      console.log('🔐 401 Unauthorized - Token expired or invalid');
      logout(); // Use your logout function
      window.location.href = '/login?error=session_expired';
    } else if (error.response?.status === 403) {
      console.log('🔐 403 Forbidden - Insufficient permissions');
      // You might want to show a permission error instead of redirecting
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

// Auth API
export const registerUser = (userData) => api.post('/auth/register', userData);
export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const updatePassword = (passwordData) => api.put('/auth/update-password', passwordData);
export const refreshToken = () => api.post('/auth/refresh');
export const logoutUser = () => api.post('/auth/logout');

// Admin API
export const getDashboardStats = () => api.get('/admin/dashboard/stats');
export const getAllUsers = (params = {}) => {
  // Convert params to match backend expectations
  const backendParams = {
    page: params.page || 1,
    limit: params.limit || 100,
    search: params.search || '',
    role: params.role || 'all',
    sortBy: params.sortBy || 'name',
    sortOrder: params.sortOrder || 'ASC'
  };
  return api.get('/admin/users', { params: backendParams });
};
export const getAllStores = (params = {}) => {
  const backendParams = {
    page: params.page || 1,
    limit: params.limit || 100,
    search: params.search || '',
    sortBy: params.sortBy || 'name',
    sortOrder: params.sortOrder || 'ASC'
  };
  return api.get('/admin/stores', { params: backendParams });
};
export const createUser = (userData) => api.post('/admin/users', userData);
export const createStore = (storeData) => api.post('/admin/stores', storeData);
export const updateUser = (userId, userData) => api.put(`/admin/users/${userId}`, userData);
export const deleteStore = (storeId) => api.delete(`/admin/stores/${storeId}`);
export const deleteUser = (userId) => api.delete(`/admin/users/${userId}`);

// Admin Profile API
export const updateAdminProfile = (profileData) => api.put('/admin/profile', profileData);
export const changeAdminPassword = (passwordData) => api.put('/admin/change-password', passwordData);

// User API
export const getStores = (search = '') => api.get(`/user/stores?search=${search}`);
export const submitRating = (ratingData) => api.post('/user/ratings', ratingData);
export const updateUserRating = (ratingId, ratingData) => api.put(`/user/ratings/${ratingId}`, ratingData);
export const getUserProfile = () => api.get('/user/profile');
export const updateUserProfile = (profileData) => api.put('/user/profile', profileData);


// Store Owner API
export const getStoreOwnerStats = () => api.get('/store-owner/stats');
export const getStoreOwnerRatings = (params = {}) => api.get('/store-owner/ratings', { params });
export const getStoreOwnerAnalytics = () => api.get('/store-owner/analytics');
export const updateStore = (storeId, storeData) => api.put(`/store-owner/stores/${storeId}`, storeData);
export const updateStoreOwnerPassword = (passwordData) => api.put('/store-owner/profile/password', passwordData);
export const getStoreOwnerProfile = () => api.get('/store-owner/profile');
export const updateStoreOwnerProfile = (profileData) => api.put('/store-owner/profile', profileData);

// Utility function to handle API errors
export const handleApiError = (error) => {
  const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
  console.error('API Error:', message);
  return { error: message };
};

export default api;