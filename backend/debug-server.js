// debug-server.js
const express = require('express');
const app = express();
const PORT = 5000;

console.log('Testing basic Express setup...');
app.get('/test', (req, res) => {
  res.json({ message: 'Basic route works' });
});

// Test each route file individually with error handling
const testRoute = (routePath, routeName) => {
  try {
    const router = require(routePath);
    app.use(routePath, router);
    console.log(`✓ ${routeName} loaded successfully`);
    return true;
  } catch (error) {
    console.error(`✗ Error loading ${routeName}:`, error.message);
    return false;
  }
};

console.log('\nTesting route files one by one:');

// Test auth routes
testRoute('./routes/auth', 'Auth routes');

// Test admin routes  
testRoute('./routes/admin', 'Admin routes');

// Test user routes
testRoute('./routes/user', 'User routes');

// Test storeOwner routes
testRoute('./routes/storeOwner', 'StoreOwner routes');

app.listen(PORT, () => {
  console.log(`\nDebug server running on port ${PORT}`);
  console.log('Visit http://localhost:5000/test to test basic route');
});