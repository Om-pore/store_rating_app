const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { generateToken } = require('../config/jwt');
const Sequelize = require('sequelize'); // Make sure to require Sequelize

const authController = {
  register: async (req, res) => {
    try {
      const { error } = validateRegistration(req.body);
      if (error) {
        return res.status(400).json({ message: error.details[0].message });
      }

      const { name, email, password, address } = req.body;

      // Normalize email to lowercase
      const normalizedEmail = email.toLowerCase().trim();

      // Check if user already exists with case-insensitive comparison
      const existingUser = await User.findOne({
        where: Sequelize.where(
          Sequelize.fn('LOWER', Sequelize.col('email')),
          normalizedEmail
        )
      });

      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // REMOVE MANUAL PASSWORD HASHING - let the model hook handle it
      // Create user with plain text password - the beforeSave hook will hash it
      const user = await User.create({
        name,
        email: normalizedEmail,
        password: password, // Send plain text password
        address,
        role: 'user'
      });

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.status(201).json({
        message: 'User created successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Error creating user', error: error.message });
    }
  },

  login: async (req, res) => {
    try {
      console.log('=== LOGIN ATTEMPT STARTED ===');

      const { error } = validateLogin(req.body);
      if (error) {
        console.log('❌ Validation error:', error.details[0].message);
        return res.status(400).json({ message: error.details[0].message });
      }

      const { email, password } = req.body;

      // Normalize email for search
      const normalizedEmail = email.toLowerCase().trim();

      // Find user with case-insensitive comparison
      const user = await User.findOne({
        where: Sequelize.where(
          Sequelize.fn('LOWER', Sequelize.col('email')),
          normalizedEmail
        )
      });

      if (!user) {
        console.log('❌ No user found with email:', normalizedEmail);
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      console.log('✅ User found:', user.id, user.email);
      console.log('Password field:', user.password.substring(0, 30) + '...');

      // Enhanced password validation with multiple fallbacks
      let isPasswordValid = false;

      // Method 1: Try bcrypt compare (if password is hashed)
      if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
        console.log('🔐 Using bcrypt comparison');
        isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          console.log('❌ Bcrypt comparison failed');
        } else {
          console.log('✅ Bcrypt comparison succeeded');
        }
      }
      // Method 2: Try direct comparison (for debugging if hooks failed)
      else {
        console.log('⚠️  Password not hashed, checking if plain text matches');
        isPasswordValid = (password === user.password);

        if (isPasswordValid) {
          console.log('⚠️  WARNING: Plain text password match - this should not happen in production!');

          // Auto-fix: Hash the password and save it
          console.log('🔄 Auto-fixing: Hashing plain text password...');
          const saltRounds = 10;
          user.password = await bcrypt.hash(password, saltRounds);
          await user.save();
          console.log('✅ Password hashed and saved');
        }
      }

      if (!isPasswordValid) {
        console.log('❌ All password validation methods failed');
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      console.log('✅ Login successful');
      console.log('Token generated:', token.substring(0, 20) + '...');

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role
        }
      });

    } catch (error) {
      console.error('❌ Login error:', error);
      res.status(500).json({ message: 'Error logging in', error: error.message });
    }
  },

  // Add this temporary test method to authController
  testLogin: async (req, res) => {
    try {
      console.log('=== TEST LOGIN (bypassing validation) ===');
      const { email, password } = req.body;

      // Direct database query without validation
      const user = await User.findOne({
        where: { email: email.toLowerCase().trim() }
      });

      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid password' });
      }

      res.json({
        success: true,
        message: 'Test login successful',
        user: { id: user.id, email: user.email }
      });

    } catch (error) {
      console.error('Test login error:', error);
      res.status(500).json({ message: 'Test login failed', error: error.message });
    }
  },

  logout: async (req, res) => {
    try {
      res.json({ message: 'Logout successful' });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ message: 'Error logging out', error: error.message });
    }
  },

  refreshToken: async (req, res) => {
    try {
      const user = req.user;

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.json({
        message: 'Token refreshed successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Token refresh error:', error);
      res.status(500).json({ message: 'Error refreshing token', error: error.message });
    }
  },

  // TEMPORARY: Reset password for testing
  resetTestPassword: async (req, res) => {
    try {
      const { email, newPassword } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Update password directly
      user.password = newPassword; // Let the hook hash it
      await user.save();

      res.json({ message: 'Password reset for testing', email });

    } catch (error) {
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Reset failed', error: error.message });
    }
  },

  // Add this to your authController.js
  debugUserPassword: async (req, res) => {
    try {
      const { email } = req.body;

      const user = await User.findOne({
        where: { email: email.toLowerCase().trim() }
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        email: user.email,
        password: user.password,
        passwordStartsWithBcrypt: user.password.startsWith('$2b$') || user.password.startsWith('$2a$'),
        passwordLength: user.password.length
      });

    } catch (error) {
      console.error('Debug error:', error);
      res.status(500).json({ message: 'Debug failed', error: error.message });
    }
  },

  updatePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      // Validate new password
      if (newPassword.length < 8 || newPassword.length > 16) {
        return res.status(400).json({ message: 'Password must be 8-16 characters long' });
      }

      if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(newPassword)) {
        return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
      }

      // Hash new password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      user.password = hashedPassword;
      await user.save();

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Password update error:', error);
      res.status(500).json({ message: 'Error updating password', error: error.message });
    }
  }
};

module.exports = authController;