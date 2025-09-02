const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(60),
    allowNull: false,
    validate: {
      len: [20, 60]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [8, 255]
    }
  },
  address: {
    type: DataTypes.STRING(400),
    allowNull: true,
    validate: {
      len: [0, 400]
    }
  },
  role: {
    type: DataTypes.ENUM('admin', 'user', 'store_owner'),
    allowNull: false,
    defaultValue: 'user'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['role']
    }
  ],
  hooks: {
    // FIXED: Use proper hook syntax
    beforeSave: async (user) => {
      console.log('beforeSave hook triggered for user:', user.email);
      
      if (user.changed('password')) {
        console.log('Password changed, hashing...');
        try {
          const saltRounds = 10;
          user.password = await bcrypt.hash(user.password, saltRounds);
          console.log('Password hashed successfully');
        } catch (error) {
          console.error('Password hashing error:', error);
          throw error;
        }
      }
      
      if (user.changed()) {
        user.updated_at = new Date();
      }
    },
    
    beforeUpdate: (user) => {
      user.updated_at = new Date();
    }
  }
});

// Class methods
User.findByEmail = function(email) {
  return this.findOne({ where: { email } });
};

User.getUsersByRole = function(role) {
  return this.findAll({ where: { role } });
};

// Instance methods
User.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Remove password from JSON output
  delete values.password;
  
  // Format dates for better readability
  if (values.created_at) {
    values.created_at = new Date(values.created_at).toISOString();
  }
  if (values.updated_at) {
    values.updated_at = new Date(values.updated_at).toISOString();
  }
  
  return values;
};

module.exports = User;