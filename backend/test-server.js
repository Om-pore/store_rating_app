// test-server.js
const express = require('express');
const app = express();
const PORT = 5001;

// Test basic route
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Test each route file individually
console.log('Testing auth routes...');
try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✓ Auth routes loaded successfully');
} catch (error) {
  console.error('✗ Error loading auth routes:', error.message);
}

console.log('Testing admin routes...');
try {
  const adminRoutes = require('./routes/admin');
  app.use('/api/admin', adminRoutes);
  console.log('✓ Admin routes loaded successfully');
} catch (error) {
  console.error('✗ Error loading admin routes:', error.message);
}

console.log('Testing user routes...');
try {
  const userRoutes = require('./routes/user');
  app.use('/api/user', userRoutes);
  console.log('✓ User routes loaded successfully');
} catch (error) {
  console.error('✗ Error loading user routes:', error.message);
}

console.log('Testing storeOwner routes...');
try {
  const storeOwnerRoutes = require('./routes/storeOwner');
  app.use('/api/store-owner', storeOwnerRoutes);
  console.log('✓ StoreOwner routes loaded successfully');
} catch (error) {
  console.error('✗ Error loading storeOwner routes:', error.message);
}

app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
});