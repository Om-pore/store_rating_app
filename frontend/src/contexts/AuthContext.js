// AuthContext.js - UPDATED with more debugging
import React, { createContext, useState, useContext, useEffect } from 'react';
import { getToken, setToken, removeToken, getUser, setUser, removeUser, isTokenValid } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      const user = getUser();
      
      console.log('🔐 Auth initialization:', { 
        token: !!token, 
        tokenValid: isTokenValid(),
        user: !!user 
      });
      
      if (token && isTokenValid() && user) {
        try {
          setCurrentUser(user);
          setIsAuthenticated(true);
          console.log('✅ User authenticated from storage');
        } catch (error) {
          console.error('❌ Token validation failed:', error);
          removeToken();
          removeUser();
          setIsAuthenticated(false);
        }
      } else {
        console.log('❌ No valid auth data found');
        if (token && !isTokenValid()) {
          console.log('⚠️ Token exists but is invalid');
          removeToken();
          removeUser();
        }
        setIsAuthenticated(false);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = (token, user, remember = false) => {
    console.log('🔐 Login called:', { token: !!token, user, remember });
    setToken(token, remember);
    setUser(user, remember);
    setCurrentUser(user);
    setIsAuthenticated(true);
    return user;
  };

  const logout = () => {
    console.log('🔐 Logout called');
    removeToken();
    removeUser();
    setCurrentUser(null);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  const updateUser = (updatedUserData) => {
    console.log('🔐 Updating user data:', updatedUserData);
    const updatedUser = { ...currentUser, ...updatedUserData };
    setCurrentUser(updatedUser);
    
    // Check where the user was stored
    const userFromLocal = localStorage.getItem('user');
    const userFromSession = sessionStorage.getItem('user');
    const remember = !!userFromLocal;
    
    setUser(updatedUser, remember);
    
    return updatedUser;
  };

  const value = {
    currentUser,
    login,
    logout,
    updateUser,
    isAuthenticated,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};