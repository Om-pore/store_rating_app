import api from './api';

export const storeOwnerService = {
  // Get store statistics
  getStoreStats: async () => {
    try {
      const response = await api.get('/store-owner/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching store stats:', error);
      throw error;
    }
  },

  // Get store ratings
  getStoreRatings: async (page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC') => {
    try {
      const response = await api.get('/store-owner/ratings', {
        params: { page, limit, sortBy, sortOrder }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching store ratings:', error);
      throw error;
    }
  },

  // Get rating analytics
  getRatingAnalytics: async () => {
    try {
      const response = await api.get('/store-owner/analytics');
      return response.data;
    } catch (error) {
      console.error('Error fetching rating analytics:', error);
      throw error;
    }
  },

  // Update store
  updateStore: async (storeId, storeData) => {
    try {
      const response = await api.put(`/store-owner/stores/${storeId}`, storeData);
      return response.data;
    } catch (error) {
      console.error('Error updating store:', error);
      throw error;
    }
  },

  // Update profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/store-owner/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  // Update password
  updatePassword: async (passwordData) => {
    try {
      const response = await api.put('/store-owner/profile/password', passwordData);
      return response.data;
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  }
};

export default storeOwnerService;