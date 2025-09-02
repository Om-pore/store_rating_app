const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Rating = sequelize.define('Rating', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  store_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'stores',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
      isInt: true
    }
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true, // Allow null for ratings without comments
    validate: {
      len: [0, 1000] // Optional: limit comment length
    }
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
  tableName: 'ratings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'store_id']
    },
    {
      fields: ['store_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['rating']
    },
    {
      fields: ['created_at']
    }
  ]
});

// Class methods
Rating.findByUserAndStore = function (userId, storeId) {
  return this.findOne({
    where: {
      user_id: userId,
      store_id: storeId
    }
  });
};

Rating.getStoreStats = function (storeId) {
  return this.findAll({
    where: { store_id: storeId },
    attributes: [
      [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings'],
      [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
      [sequelize.fn('MIN', sequelize.col('rating')), 'min_rating'],
      [sequelize.fn('MAX', sequelize.col('rating')), 'max_rating']
    ],
    raw: true
  });
};

Rating.getUserStats = function (userId) {
  return this.findAll({
    where: { user_id: userId },
    attributes: [
      [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings'],
      [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating_given']
    ],
    raw: true
  });
};

Rating.getRatingDistribution = function (storeId) {
  return this.findAll({
    where: { store_id: storeId },
    attributes: [
      'rating',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['rating'],
    order: [['rating', 'ASC']],
    raw: true
  });
};

// Instance methods
Rating.prototype.toJSON = function () {
  const values = Object.assign({}, this.get());

  // Format dates for better readability
  if (values.created_at) {
    values.created_at = new Date(values.created_at).toISOString();
  }
  if (values.updated_at) {
    values.updated_at = new Date(values.updated_at).toISOString();
  }

  return values;
};

// Hooks
Rating.beforeUpdate((rating) => {
  rating.updated_at = new Date();
});

// Associations are defined in models/index.js

module.exports = Rating;