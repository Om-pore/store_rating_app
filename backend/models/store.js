const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Store = sequelize.define('Store', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(60),
    allowNull: false,
    validate: {
      len: [1, 60]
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
  address: {
    type: DataTypes.STRING(400),
    allowNull: false,
    validate: {
      len: [1, 400]
    }
  },
  owner_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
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
  tableName: 'stores',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['owner_id']
    },
    {
      fields: ['name']
    },
    {
      fields: ['email']
    }
  ]
});

// Class methods
Store.findByOwner = function(ownerId) {
  return this.findAll({
    where: { owner_id: ownerId }
  });
};

Store.search = function(searchTerm) {
  return this.findAll({
    where: {
      [Op.or]: [
        { name: { [Op.like]: `%${searchTerm}%` } },
        { address: { [Op.like]: `%${searchTerm}%` } }
      ]
    }
  });
};

// Instance methods
Store.prototype.toJSON = function() {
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
Store.beforeUpdate((store) => {
  store.updated_at = new Date();
});

module.exports = Store;