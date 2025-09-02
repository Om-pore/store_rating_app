const { Store, Rating, User, sequelize } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

const storeOwnerController = {
  // Get store owner dashboard statistics
  getStoreStats: async (req, res) => {
    try {
      const ownerId = req.user.id;

      // Get all stores owned by this user
      const stores = await Store.findAll({
        where: { owner_id: ownerId },
        include: [{
          model: Rating,
          attributes: ['id', 'rating', 'comment', 'created_at']
        }]
      });

      // Calculate total ratings and average rating
      let totalRatings = 0;
      let totalRatingValue = 0;
      let storeDetails = [];

      for (const store of stores) {
        const ratings = store.Ratings || [];
        const storeRatingsCount = ratings.length;
        const storeTotalRating = ratings.reduce((sum, rating) => sum + rating.rating, 0);
        const averageRating = storeRatingsCount > 0 ? (storeTotalRating / storeRatingsCount).toFixed(2) : 0;

        totalRatings += storeRatingsCount;
        totalRatingValue += storeTotalRating;

        storeDetails.push({
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
          totalRatings: storeRatingsCount,
          averageRating: parseFloat(averageRating)
        });
      }

      // Calculate overall average rating
      const overallAverageRating = totalRatings > 0 ? (totalRatingValue / totalRatings).toFixed(2) : 0;

      res.json({
        totalStores: stores.length,
        totalRatings,
        overallAverageRating: parseFloat(overallAverageRating),
        stores: storeDetails
      });
    } catch (error) {
      console.error('Error fetching store stats:', error);
      res.status(500).json({ message: 'Error fetching store statistics', error: error.message });
    }
  },

  // Get all ratings for the store owner's stores
  getStoreRatings: async (req, res) => {
    try {
      const ownerId = req.user.id;
      const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

      const offset = (page - 1) * limit;

      // Get all stores owned by this user
      const stores = await Store.findAll({
        where: { owner_id: ownerId },
        attributes: ['id']
      });

      const storeIds = stores.map(store => store.id);

      if (storeIds.length === 0) {
        return res.json({
          ratings: [],
          totalPages: 0,
          currentPage: parseInt(page),
          totalRatings: 0
        });
      }

      // Get ratings for these stores with pagination
      const { count, rows: ratings } = await Rating.findAndCountAll({
        where: {
          store_id: {
            [Op.in]: storeIds
          }
        },
        order: [[sortBy, sortOrder.toUpperCase()]],
        limit: parseInt(limit),
        offset: offset,
        include: [
          {
            model: User,
            attributes: ['id', 'name', 'email']
          },
          {
            model: Store,
            attributes: ['id', 'name', 'address']
          }
        ]
      });

      res.json({
        ratings,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        totalRatings: count
      });
    } catch (error) {
      console.error('Error fetching store ratings:', error);
      res.status(500).json({ message: 'Error fetching store ratings', error: error.message });
    }
  },

  // Get detailed rating analytics for store owner
  getRatingAnalytics: async (req, res) => {
    try {
      const ownerId = req.user.id;

      // Get all stores owned by this user
      const stores = await Store.findAll({
        where: { owner_id: ownerId },
        include: [{
          model: Rating,
          attributes: ['rating', 'created_at']
        }]
      });

      // Calculate rating distribution
      const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let totalRatings = 0;
      let totalRatingValue = 0;
      const recentRatings = [];

      // Process each store's ratings
      for (const store of stores) {
        for (const rating of store.Ratings) {
          ratingDistribution[rating.rating]++;
          totalRatings++;
          totalRatingValue += rating.rating;

          // Collect recent ratings (last 10)
          if (recentRatings.length < 10) {
            recentRatings.push({
              store: store.name,
              rating: rating.rating,
              date: rating.created_at
            });
          }
        }
      }

      // Calculate average rating
      const averageRating = totalRatings > 0 ? (totalRatingValue / totalRatings).toFixed(2) : 0;

      // Sort recent ratings by date (newest first)
      recentRatings.sort((a, b) => new Date(b.date) - new Date(a.date));

      res.json({
        totalRatings,
        averageRating: parseFloat(averageRating),
        ratingDistribution,
        recentRatings: recentRatings.slice(0, 10)
      });
    } catch (error) {
      console.error('Error fetching rating analytics:', error);
      res.status(500).json({ message: 'Error fetching rating analytics', error: error.message });
    }
  },

  // Update store information
  updateStore: async (req, res) => {
    try {
      const ownerId = req.user.id;
      const { id } = req.params;
      const { name, email, address } = req.body;

      // Find the store and verify ownership
      const store = await Store.findOne({
        where: {
          id,
          owner_id: ownerId
        }
      });

      if (!store) {
        return res.status(404).json({ message: 'Store not found or you do not have permission to update it' });
      }

      // Check if email is being changed and if it's already taken
      if (email && email !== store.email) {
        const existingStore = await Store.findOne({ where: { email } });
        if (existingStore) {
          return res.status(400).json({ message: 'Another store with this email already exists' });
        }
      }

      // Validate name length if provided
      if (name && (name.length < 1 || name.length > 60)) {
        return res.status(400).json({ message: 'Store name must be between 1 and 60 characters' });
      }

      // Validate address length if provided
      if (address && address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Update store
      await store.update({
        name: name || store.name,
        email: email || store.email,
        address: address || store.address
      });

      // Get updated store with owner information
      const updatedStore = await Store.findByPk(store.id, {
        include: [{
          model: User,
          as: 'Owner',
          attributes: ['id', 'name', 'email']
        }]
      });

      res.json({
        message: 'Store updated successfully',
        store: updatedStore
      });
    } catch (error) {
      console.error('Error updating store:', error);
      res.status(500).json({ message: 'Error updating store', error: error.message });
    }
  },

  // Add this to your storeOwnerController.js
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      const { name, address } = req.body;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Validate name length if provided
      if (name && (name.length < 2 || name.length > 60)) {
        return res.status(400).json({ message: 'Name must be between 2 and 60 characters' });
      }

      // Validate address length if provided
      if (address && address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Update user
      await user.update({
        name: name || user.name,
        address: address || user.address
      });

      // Return updated user without password
      const userResponse = user.toJSON();
      delete userResponse.password;

      res.json({
        message: 'Profile updated successfully',
        user: userResponse
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
  },

  // In storeOwnerController.js - FIXED updatePassword
  updatePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Verify current password - ENHANCED DEBUGGING
      console.log('=== PASSWORD VERIFICATION DEBUG ===');
      console.log('Current password from request:', currentPassword);
      console.log('Stored password hash:', user.password.substring(0, 30) + '...');
      console.log('Hash starts with $2b$:', user.password.startsWith('$2b$'));

      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      console.log('Bcrypt compare result:', isCurrentPasswordValid);

      if (!isCurrentPasswordValid) {
        console.log('❌ Current password verification failed');
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      console.log('✅ Current password verified successfully');

      // Validate new password
      if (newPassword.length < 8 || newPassword.length > 16) {
        return res.status(400).json({ message: 'Password must be 8-16 characters long' });
      }

      if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(newPassword)) {
        return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
      }

      console.log('🔄 Updating to new password...');
      console.log('New password (plain):', newPassword);

      // DON'T manually hash it - let the model hook handle it!
      user.password = newPassword; // Set plain text password
      await user.save(); // Let the beforeSave hook hash it

      console.log('✅ Password updated successfully');
      console.log('New stored password:', user.password.substring(0, 30) + '...');

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('❌ Password update error:', error);
      res.status(500).json({ message: 'Error updating password', error: error.message });
    }
  }
};

module.exports = storeOwnerController;