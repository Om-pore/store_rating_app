const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// In your auth routes file, add:
router.post('/test-login', authController.testLogin);
router.post('/debug-password', authController.debugUserPassword);

// Protected routes
router.post('/logout', authenticateToken, authController.logout);
router.post('/refresh', authenticateToken, authController.refreshToken);
router.put('/update-password', authenticateToken, authController.updatePassword);

module.exports = router;