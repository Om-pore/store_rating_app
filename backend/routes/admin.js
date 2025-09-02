const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Apply authentication and authorization to ALL admin routes
router.use(authenticateToken);
router.use((req, res, next) => {
  authorizeRoles(['admin'])(req, res, next);
});

// Dashboard routes
router.get('/dashboard/stats', adminController.getDashboardStats);

// Admin profile routes
router.put('/change-password', adminController.changePassword);
router.put('/profile', adminController.updateProfile);

// User management routes
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.delete('/users/:id', adminController.deleteUser);

// Add this route to admin.js
router.put('/users/:id', adminController.updateUser);

// Store management routes
router.get('/stores', adminController.getAllStores);
router.post('/stores', adminController.createStore);
router.delete('/stores/:id', adminController.deleteStore);

module.exports = router;