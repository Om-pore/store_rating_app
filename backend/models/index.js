const sequelize = require('../config/database');
const User = require('./user');
const Store = require('./store');
const Rating = require('./rating');

// Define associations
User.hasMany(Store, { foreignKey: 'owner_id' });
Store.belongsTo(User, { foreignKey: 'owner_id' });

User.hasMany(Rating, { foreignKey: 'user_id' });
Rating.belongsTo(User, { foreignKey: 'user_id' });

Store.hasMany(Rating, { foreignKey: 'store_id' });
Rating.belongsTo(Store, { foreignKey: 'store_id' });

module.exports = {
  sequelize,
  User,
  Store,
  Rating
};