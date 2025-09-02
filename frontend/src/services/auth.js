// src/services/auth.js

// Token management functions
export const getToken = () => {
  return localStorage.getItem('token') || sessionStorage.getItem('token');
};

export const setToken = (token, remember = false) => {
  if (remember) {
    localStorage.setItem('token', token);
  } else {
    sessionStorage.setItem('token', token);
  }
};

export const removeToken = () => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
};

export const isAuthenticated = () => {
  return !!getToken();
};

// User management functions
export const getUser = () => {
  const user = localStorage.getItem('user') || sessionStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const setUser = (user, remember = false) => {
  const userString = JSON.stringify(user);
  if (remember) {
    localStorage.setItem('user', userString);
  } else {
    sessionStorage.setItem('user', userString);
  }
};

export const removeUser = () => {
  localStorage.removeItem('user');
  sessionStorage.removeItem('user');
};

// Login function
export const login = (token, user, remember = false) => {
  setToken(token, remember);
  setUser(user, remember);
};

// Logout function
export const logout = () => {
  removeToken();
  removeUser();
  window.location.href = '/login';
};

// Get authorization header for API requests
export const getAuthHeader = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Check if user has specific role
export const hasRole = (role) => {
  const user = getUser();
  return user && user.role === role;
};

// Check if user has any of the specified roles
export const hasAnyRole = (roles) => {
  const user = getUser();
  return user && roles.includes(user.role);
};

// Get user role
export const getUserRole = () => {
  const user = getUser();
  return user ? user.role : null;
};

// Check if token is valid (basic validation)
export const isTokenValid = () => {
  const token = getToken();
  if (!token) return false;
  
  try {
    // Simple check if token exists and has 3 parts (JWT format)
    const parts = token.split('.');
    return parts.length === 3;
  } catch (error) {
    return false;
  }
};

// Default export with all functions
export default {
  getToken,
  setToken,
  removeToken,
  isAuthenticated,
  getUser,
  setUser,
  removeUser,
  login,
  logout,
  getAuthHeader,
  hasRole,
  hasAnyRole,
  getUserRole,
  isTokenValid
};