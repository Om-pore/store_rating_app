// const express = require('express');
// const { authenticateToken, authorizeRoles } = require('../middleware/auth');
// const userController = require('../controllers/userController');

// const router = express.Router();

// // All routes require authentication
// router.use(authenticateToken);

// // Profile routes - available for all roles (user, admin, store_owner)
// router.put('/profile', authorizeRoles('user', 'admin', 'store_owner'), userController.updateProfile);
// router.post('/update-password', authorizeRoles('user', 'admin', 'store_owner'), userController.updatePassword);

// // Optional: Common stats endpoint for all roles
// router.get('/stats', authorizeRoles('user', 'admin', 'store_owner'), (req, res) => {
//   // You can create a common stats function or redirect to role-specific stats
//   res.json({ 
//     message: 'Common stats endpoint',
//     user: req.user 
//   });
// });

// module.exports = router;