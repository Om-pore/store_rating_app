const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const storeOwnerController = require('../controllers/storeOwnerController');

const router = express.Router();

// Apply authentication and authorization to ALL store owner routes
router.use(authenticateToken);
router.use(authorizeRoles(['store_owner']));

// profile
router.put('/profile', storeOwnerController.updateProfile);

// Store owner dashboard routes
router.get('/stats', storeOwnerController.getStoreStats);
router.get('/ratings', storeOwnerController.getStoreRatings);
router.get('/analytics', storeOwnerController.getRatingAnalytics);

// Store management routes
router.put('/stores/:id', storeOwnerController.updateStore);

// Profile routes
router.put('/profile/password', storeOwnerController.updatePassword);

module.exports = router;