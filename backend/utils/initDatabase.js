const { User, Store, Rating, sequelize } = require('../models');
const bcrypt = require('bcryptjs');
const createAdminUser = require('./createAdmin'); // Import the dedicated function

const initDatabase = async () => {
  try {
    // Sync all models
    await sequelize.sync({ force: false });
    console.log('Database synced successfully');
    
    // Create admin user using the dedicated function
    await createAdminUser();
    
    // Check if we already have sample data to avoid duplicates
    const existingStores = await Store.count();
    if (existingStores > 0) {
      console.log('Sample data already exists');
      return;
    }
    
    // Create some sample store owners
    const storeOwner1 = await User.create({
      name: 'John Doe Store Owner',
      email: 'storeowner1@example.com',
      password: await bcrypt.hash('StoreOwner123!', 10),
      role: 'store_owner',
      address: '123 Main Street, Cityville'
    });
    
    const storeOwner2 = await User.create({
      name: 'Jane Smith Store Owner',
      email: 'storeowner2@example.com',
      password: await bcrypt.hash('StoreOwner123!', 10),
      role: 'store_owner',
      address: '456 Oak Avenue, Townsville'
    });
    
    // Create some sample stores
    const store1 = await Store.create({
      name: 'Best Electronics Store',
      email: 'electronics@example.com',
      address: '789 Tech Road, Cityville',
      owner_id: storeOwner1.id
    });
    
    const store2 = await Store.create({
      name: 'Quality Furniture Mart',
      email: 'furniture@example.com',
      address: '101 Design Street, Townsville',
      owner_id: storeOwner1.id
    });
    
    const store3 = await Store.create({
      name: 'Fresh Food Market',
      email: 'foodmarket@example.com',
      address: '202 Grocery Lane, Cityville',
      owner_id: storeOwner2.id
    });
    
    console.log('Sample data created successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

module.exports = initDatabase;