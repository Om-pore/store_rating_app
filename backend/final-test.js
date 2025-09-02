// final-test.js
const express = require('express');
const app = express();

console.log('Testing basic route...');
app.get('/test', (req, res) => res.json({ ok: true }));

console.log('Testing auth routes...');
try {
  const authRouter = express.Router();
  authRouter.post('/test', (req, res) => res.json({ auth: true }));
  app.use('/api/auth', authRouter);
  console.log('✓ Auth router created');
} catch (error) {
  console.error('Auth router error:', error);
}

console.log('Testing admin routes...');
try {
  const adminRouter = express.Router();
  adminRouter.get('/test', (req, res) => res.json({ admin: true }));
  adminRouter.delete('/test/:id', (req, res) => res.json({ id: req.params.id }));
  app.use('/api/admin', adminRouter);
  console.log('✓ Admin router created');
} catch (error) {
  console.error('Admin router error:', error);
}

// Test the actual route files
console.log('\nTesting actual route files...');
try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth-actual', authRoutes);
  console.log('✓ Actual auth routes loaded');
} catch (error) {
  console.error('Actual auth routes error:', error);
}

app.listen(5000, () => console.log('Test server on port 5000'));