const { Store, Rating, User, sequelize } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

const userController = {
  // Get all stores with search functionality
  getAllStores: async (req, res) => {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10, search = '' } = req.query;

      const offset = (page - 1) * limit;

      // Build where clause for search
      let whereClause = {};
      if (search) {
        whereClause = {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { address: { [Op.like]: `%${search}%` } }
          ]
        };
      }

      // Get stores with pagination and include ratings
      const { count, rows: stores } = await Store.findAndCountAll({
        where: whereClause,
        order: [['name', 'ASC']],
        limit: parseInt(limit),
        offset: offset,
        include: [{
          model: Rating,
          attributes: ['rating']
        }]
      });

      // Get user's ratings to display which stores they've rated
      const userRatings = await Rating.findAll({
        where: { user_id: userId },
        attributes: ['store_id', 'rating']
      });

      const userRatingsMap = {};
      userRatings.forEach(rating => {
        userRatingsMap[rating.store_id] = rating.rating;
      });

      // Calculate average rating for each store and add user's rating if exists
      const storesWithRatings = await Promise.all(
        stores.map(async (store) => {
          const storeJson = store.toJSON();
          const ratings = storeJson.Ratings;

          // Calculate average rating
          if (ratings.length > 0) {
            const totalRating = ratings.reduce((sum, rating) => sum + rating.rating, 0);
            storeJson.averageRating = (totalRating / ratings.length).toFixed(2);
          } else {
            storeJson.averageRating = 'No ratings yet';
          }

          // Add user's rating if exists
          storeJson.userRating = userRatingsMap[store.id] || null;

          // Get owner information
          const owner = await User.findByPk(store.owner_id, {
            attributes: ['name', 'email']
          });
          storeJson.owner = owner;

          delete storeJson.Ratings;
          return storeJson;
        })
      );

      res.json({
        stores: storesWithRatings,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        totalStores: count
      });
    } catch (error) {
      console.error('Error fetching stores:', error);
      res.status(500).json({ message: 'Error fetching stores', error: error.message });
    }
  },

  // Submit or update a rating for a store
  submitRating: async (req, res) => {
    try {
      const userId = req.user.id;
      const { storeId, rating } = req.body;

      // Validate rating
      if (!storeId || !rating) {
        return res.status(400).json({ message: 'Store ID and rating are required' });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
      }

      // Check if store exists
      const store = await Store.findByPk(storeId);
      if (!store) {
        return res.status(404).json({ message: 'Store not found' });
      }

      // Check if user already rated this store
      const existingRating = await Rating.findOne({
        where: {
          user_id: userId,
          store_id: storeId
        }
      });

      let ratingAction = '';
      let ratingRecord;

      if (existingRating) {
        // Update existing rating
        await existingRating.update({ rating });
        ratingAction = 'updated';
        ratingRecord = existingRating;
      } else {
        // Create new rating
        ratingRecord = await Rating.create({
          user_id: userId,
          store_id: storeId,
          rating
        });
        ratingAction = 'submitted';
      }

      // Calculate new average rating for the store
      const storeRatings = await Rating.findAll({
        where: { store_id: storeId },
        attributes: ['rating']
      });

      let averageRating = 'No ratings yet';
      if (storeRatings.length > 0) {
        const totalRating = storeRatings.reduce((sum, r) => sum + r.rating, 0);
        averageRating = (totalRating / storeRatings.length).toFixed(2);
      }

      res.json({
        message: `Rating ${ratingAction} successfully`,
        rating: ratingRecord,
        averageRating: parseFloat(averageRating) || averageRating
      });
    } catch (error) {
      console.error('Error submitting rating:', error);
      res.status(500).json({ message: 'Error submitting rating', error: error.message });
    }
  },

  // Get user's rating history
  getRatingHistory: async (req, res) => {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (page - 1) * limit;

      // Get user's ratings with store information
      const { count, rows: ratings } = await Rating.findAndCountAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset,
        include: [{
          model: Store,
          attributes: ['id', 'name', 'address']
        }]
      });

      res.json({
        ratings,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        totalRatings: count
      });
    } catch (error) {
      console.error('Error fetching rating history:', error);
      res.status(500).json({ message: 'Error fetching rating history', error: error.message });
    }
  },

  // Update user profile
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      const { name, address } = req.body;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Validate name if provided
      if (name && (name.length < 20 || name.length > 60)) {
        return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
      }

      // Validate address if provided
      if (address && address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Update user
      await user.update({
        name: name || user.name,
        address: address || user.address
      });

      // Return updated user without password
      const updatedUser = user.toJSON();
      delete updatedUser.password;

      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
  },

  // Change password for user
  updatePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      console.log("User ID:", userId);

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      console.log("User found:", user.email);

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      console.log("Current password validation:", isCurrentPasswordValid);

      if (!isCurrentPasswordValid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      console.log("Password is OK");

      // Validate new password
      if (newPassword.length < 8 || newPassword.length > 16) {
        return res.status(400).json({ message: 'Password must be 8-16 characters long' });
      }

      if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(newPassword)) {
        return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
      }

      // REMOVE MANUAL HASHING - let the model hook handle it
      console.log("Setting plain text password (model hook will hash it):", newPassword);

      // Update password with plain text - the beforeSave hook will hash it
      user.password = newPassword;
      await user.save();

      console.log("Password updated successfully");

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Error updating password:', error);
      res.status(500).json({ message: 'Error updating password', error: error.message });
    }
  },


  // Get user dashboard statistics
  getUserStats: async (req, res) => {
    try {
      const userId = req.user.id;

      // Get total ratings submitted by user
      const totalRatings = await Rating.count({
        where: { user_id: userId }
      });

      // Get average rating given by user
      const userRatings = await Rating.findAll({
        where: { user_id: userId },
        attributes: ['rating']
      });

      let averageRatingGiven = 'No ratings submitted';
      if (userRatings.length > 0) {
        const totalRating = userRatings.reduce((sum, rating) => sum + rating.rating, 0);
        averageRatingGiven = (totalRating / userRatings.length).toFixed(2);
      }

      // Get recent ratings
      const recentRatings = await Rating.findAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit: 5,
        include: [{
          model: Store,
          attributes: ['name']
        }]
      });

      res.json({
        totalRatings,
        averageRatingGiven: parseFloat(averageRatingGiven) || averageRatingGiven,
        recentRatings
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({ message: 'Error fetching user statistics', error: error.message });
    }
  }
};

module.exports = userController;