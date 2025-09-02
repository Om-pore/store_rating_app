const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

// All routes require authentication and user role
router.use(authenticateToken);
router.use(authorizeRoles('user'));

// Store routes
router.get('/stores', userController.getAllStores);

// Rating routes
router.post('/ratings', userController.submitRating);
router.get('/ratings/history', userController.getRatingHistory);

// Profile routes
router.put('/profile', userController.updateProfile);
router.post('/update-password', userController.updatePassword);

// Dashboard routes
router.get('/stats', userController.getUserStats);

module.exports = router;