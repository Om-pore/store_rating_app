const { verifyToken } = require('../config/jwt');
const { User } = require('../models');

// middleware/auth.js - Update the authenticateToken function
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  console.log('Authorization header:', authHeader);
  console.log('Extracted token:', token ? `${token.substring(0, 20)}...` : 'No token');

  if (!token) {
    return res.status(401).json({
      message: 'Access token required',
      code: 'TOKEN_REQUIRED'
    });
  }

  try {
    const decoded = verifyToken(token);
    console.log('Decoded token:', decoded);

    // Check if token is expired
    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      return res.status(403).json({
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    const user = await User.findByPk(decoded.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(403).json({
        message: 'Invalid token',
        code: 'USER_NOT_FOUND'
      });
    }

    console.log('Authenticated user:', user.id, user.email, user.role);
    req.user = user;
    next();
  } catch (error) {
    console.error('Token verification error:', error.message);

    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    return res.status(403).json({
      message: 'Token verification failed',
      code: 'TOKEN_ERROR'
    });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    console.log('User role:', req.user?.role);
    console.log('Allowed roles:', roles.flat());

    const allowedRoles = roles.flat();

    if (!allowedRoles.includes(req.user.role)) {
      console.log('Access denied - role mismatch');
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    console.log('Access granted');
    next();
  };
};

module.exports = { authenticateToken, authorizeRoles };