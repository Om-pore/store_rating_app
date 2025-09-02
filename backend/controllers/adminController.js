const { User, Store, Rating, sequelize } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

const adminController = {
  // Get dashboard statistics
  getDashboardStats: async (req, res) => {
    try {
      const totalUsers = await User.count();
      const totalStores = await Store.count();
      const totalRatings = await Rating.count();

      res.json({
        totalUsers,
        totalStores,
        totalRatings
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ message: 'Error fetching dashboard statistics', error: error.message });
    }
  },

  // Get all users with filtering and sorting
  getAllUsers: async (req, res) => {
    try {
      const { page = 1, limit = 10, search, sortBy = 'name', sortOrder = 'ASC', role } = req.query;

      const offset = (page - 1) * limit;

      // Build where clause for search
      let whereClause = {};
      if (search) {
        whereClause = {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { address: { [Op.like]: `%${search}%` } }
          ]
        };
      }

      // Add role filter if provided
      if (role && role !== 'all') {
        whereClause.role = role;
      }

      // Get users with pagination - FIXED: Remove alias
      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ['password'] },
        order: [[sortBy, sortOrder.toUpperCase()]],
        limit: parseInt(limit),
        offset: offset,
        include: [{
          model: Store,
          // No alias since no custom alias is defined
          attributes: ['id', 'name']
        }]
      });

      // For store owners, calculate average rating
      const usersWithRatings = await Promise.all(
        users.map(async (user) => {
          const userJson = user.toJSON();

          if (user.role === 'store_owner') {
            const stores = await Store.findAll({
              where: { owner_id: user.id },
              include: [{
                model: Rating,
                attributes: ['rating']
              }]
            });

            let totalRating = 0;
            let ratingCount = 0;

            stores.forEach(store => {
              store.Ratings.forEach(rating => {
                totalRating += rating.rating;
                ratingCount++;
              });
            });

            userJson.averageRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(2) : 'No ratings';
          }

          return userJson;
        })
      );

      res.json({
        users: usersWithRatings,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        totalUsers: count
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
  },

  // Get all stores with filtering and sorting
  getAllStores: async (req, res) => {
    try {
      const { page = 1, limit = 10, search, sortBy = 'name', sortOrder = 'ASC' } = req.query;

      const offset = (page - 1) * limit;

      // Build where clause for search
      let whereClause = {};
      if (search) {
        whereClause = {
          [Op.or]: [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { address: { [Op.like]: `%${search}%` } }
          ]
        };
      }

      // Get stores with pagination - FIXED: Remove aliases
      const { count, rows: stores } = await Store.findAndCountAll({
        where: whereClause,
        order: [[sortBy, sortOrder.toUpperCase()]],
        limit: parseInt(limit),
        offset: offset,
        include: [
          {
            model: User,
            // No alias since no custom alias is defined
            attributes: ['id', 'name', 'email']
          },
          {
            model: Rating,
            // No alias since no custom alias is defined
            attributes: ['rating']
          }
        ]
      });

      // Calculate average rating for each store and properly serialize
      const storesWithRatings = stores.map(store => {
        const storePlain = store.get({ plain: true });

        // Calculate average rating
        if (storePlain.Ratings && storePlain.Ratings.length > 0) {
          const totalRating = storePlain.Ratings.reduce((sum, rating) => sum + rating.rating, 0);
          storePlain.averageRating = (totalRating / storePlain.Ratings.length).toFixed(2);
        } else {
          storePlain.averageRating = 'No ratings';
        }

        // The user will be available as 'User' (default association name)
        storePlain.Owner = storePlain.User;

        // Remove unwanted fields
        delete storePlain.User;
        delete storePlain.Ratings;
        delete storePlain.created_at;
        delete storePlain.updated_at;

        return storePlain;
      });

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

  // Create a new user (admin or store owner)
  createUser: async (req, res) => {
    try {
      const { name, email, password, address, role } = req.body;

      // Validate required fields
      if (!name || !email || !password || !role) {
        return res.status(400).json({ message: 'Name, email, password, and role are required' });
      }

      // Validate role
      if (!['admin', 'store_owner', 'user'].includes(role)) {
        return res.status(400).json({ message: 'Role must be admin, store_owner, or user' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      // Validate name length
      if (name.length < 2 || name.length > 60) {
        return res.status(400).json({ message: 'Name must be between 2 and 60 characters' });
      }

      // Validate address length if provided
      if (address && address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Validate password
      if (password.length < 8 || password.length > 16) {
        return res.status(400).json({ message: 'Password must be 8-16 characters long' });
      }

      if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(password)) {
        return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
      }

      // Create user with plain text password - the beforeSave hook will hash it
      const user = await User.create({
        name,
        email,
        password,
        address: address || null,
        role
      });

      // Return user without password
      const userResponse = user.toJSON();
      delete userResponse.password;

      res.status(201).json({
        message: 'User created successfully',
        user: userResponse
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ message: 'Error creating user', error: error.message });
    }
  },

  // Create a new store - FIXED: Remove alias
  createStore: async (req, res) => {
    try {
      const { name, email, address, ownerId } = req.body;

      // Validate required fields
      if (!name || !email || !address || !ownerId) {
        return res.status(400).json({ message: 'Name, email, address, and ownerId are required' });
      }

      // Check if owner exists and is a store owner
      const owner = await User.findOne({
        where: {
          id: ownerId,
          role: 'store_owner'
        }
      });

      if (!owner) {
        return res.status(400).json({ message: 'Owner must be a store owner' });
      }

      // Check if store with email already exists
      const existingStore = await Store.findOne({ where: { email } });
      if (existingStore) {
        return res.status(400).json({ message: 'Store with this email already exists' });
      }

      // Validate name length
      if (name.length < 1 || name.length > 60) {
        return res.status(400).json({ message: 'Store name must be between 1 and 60 characters' });
      }

      // Validate address length
      if (address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Create store
      const store = await Store.create({
        name,
        email,
        address,
        owner_id: ownerId
      });

      // Include owner information in response - FIXED: Remove alias
      const storeWithOwner = await Store.findByPk(store.id, {
        include: [{
          model: User,
          // No alias since no custom alias is defined
          attributes: ['id', 'name', 'email']
        }]
      });

      res.status(201).json({
        message: 'Store created successfully',
        store: storeWithOwner
      });
    } catch (error) {
      console.error('Error creating store:', error);
      res.status(500).json({ message: 'Error creating store', error: error.message });
    }
  },

  // Add this to your adminController.js
  // Update user (admin only)
  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, address, role } = req.body;

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Validate role if provided
      if (role && !['admin', 'store_owner', 'user'].includes(role)) {
        return res.status(400).json({ message: 'Role must be admin, store_owner, or user' });
      }

      // Update user fields
      if (name) user.name = name;
      if (email) user.email = email;
      if (address !== undefined) user.address = address;
      if (role) user.role = role;

      await user.save();

      // Return updated user without password
      const userResponse = user.toJSON();
      delete userResponse.password;

      res.json({
        message: 'User updated successfully',
        user: userResponse
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ message: 'Error updating user', error: error.message });
    }
  },

  // Delete a user
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;

      // Prevent deletion of own account
      if (parseInt(id) === req.user.id) {
        return res.status(400).json({ message: 'You cannot delete your own account' });
      }

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await user.destroy();

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
  },

  // Admin change password
  changePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const adminId = req.user.id;

      // Validate required fields
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current password and new password are required' });
      }

      // Find admin
      const admin = await User.findByPk(adminId);
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found' });
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, admin.password);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      // Validate new password
      if (newPassword.length < 8 || newPassword.length > 16) {
        return res.status(400).json({ message: 'Password must be 8-16 characters long' });
      }

      if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(newPassword)) {
        return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
      }

      // Update password (model hook will hash it)
      admin.password = newPassword;
      await admin.save();

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({ message: 'Error changing password', error: error.message });
    }
  },

  // Admin update profile
  updateProfile: async (req, res) => {
    try {
      const { name, address } = req.body;
      const adminId = req.user.id;

      // Validate name length if provided
      if (name && (name.length < 2 || name.length > 60)) {
        return res.status(400).json({ message: 'Name must be between 2 and 60 characters' });
      }

      // Validate address length if provided
      if (address && address.length > 400) {
        return res.status(400).json({ message: 'Address cannot exceed 400 characters' });
      }

      // Update admin profile
      const admin = await User.findByPk(adminId);
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found' });
      }

      if (name) admin.name = name;
      if (address !== undefined) admin.address = address;

      await admin.save();

      // Return updated admin without password
      const adminResponse = admin.toJSON();
      delete adminResponse.password;

      res.json({
        message: 'Profile updated successfully',
        user: adminResponse
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
  },

  // Delete a store
  deleteStore: async (req, res) => {
    try {
      const { id } = req.params;

      const store = await Store.findByPk(id);

      if (!store) {
        return res.status(404).json({ message: 'Store not found' });
      }

      await store.destroy();

      res.json({ message: 'Store deleted successfully' });
    } catch (error) {
      console.error('Error deleting store:', error);
      res.status(500).json({ message: 'Error deleting store', error: error.message });
    }
  }
};

module.exports = adminController;