// services/userService.js
import api from './api';

export const userService = {
    // Get all stores with search and pagination
    getAllStores: async (page = 1, limit = 10, search = '') => {
        try {
            const response = await api.get('/user/stores', {
                params: { page, limit, search }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Submit or update a rating
    submitRating: async (storeId, rating, comment = '') => {
        try {
            const response = await api.post('/user/ratings', {
                storeId,
                rating,
                comment
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get rating history
    getRatingHistory: async (page = 1, limit = 10) => {
        try {
            const response = await api.get('/user/ratings/history', {
                params: { page, limit }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    updateProfile: async (profileData) => {
        const response = await api.put('/user/profile', profileData);
        return response.data;
    },

    updatePassword: async (passwordData) => {
        const response = await api.post('/user/update-password', passwordData);
        return response.data;
    },

    getUserStats: async () => {
        const response = await api.get('/user/stats');
        return response.data;
    }
};