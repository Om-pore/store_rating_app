import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Header from './components/common/Header';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminChangePassword from './components/admin/AdminChangePassword';
import AdminProfileSettings from './components/admin/AdminProfileSettings';
import UserManagement from './components/admin/UserManagement'; // Add this import
import StoreManagement from './components/admin/StoreManagement'; // Add this import
import UserDashboard from './components/user/UserDashboard';
import StoreOwnerDashboard from './components/storeOwner/StoreOwnerDashboard';
import StoreList from './components/user/StoreList';
import MyRatings from './components/user/MyRatings';
import ProfileSettings from './components/user/ProfileSettings';
import ChangePassword from './components/user/ChangePassword';
import Unauthorized from './components/common/Unauthorized';
import StoreOwnerProfileSettings from './components/storeOwner/StoreOwnerProfileSettings';
import StoreOwnerChangePassword from './components/storeOwner/StoreOwnerChangePassword';
import RatingList from './components/storeOwner/RatingList';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import './styles/Header.css';
import About from './components/common/About';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Header />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/about" element={<About />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/store-owner/profile-settings" element={<StoreOwnerProfileSettings />} />
            <Route path="/store-owner/change-password" element={<StoreOwnerChangePassword />} />

            {/* Admin nested routes */}
            <Route path="/admin/*" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Routes>
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="stores" element={<StoreManagement />} />
                  <Route path="change-password" element={<AdminChangePassword />} />
                  <Route path="profile-settings" element={<AdminProfileSettings />} />
                </Routes>
              </ProtectedRoute>
            } />

            {/* Store Owner routes */}
            <Route
              path="/store-owner/*"
              element={
                <ProtectedRoute allowedRoles={['store_owner']}>
                  <StoreOwnerDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/store-owner/ratings"
              element={
                <ProtectedRoute allowedRoles={['store_owner']}>
                  <RatingList isStoreOwnerView={true} />
                </ProtectedRoute>
              }
            />

            {/* User routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserDashboard />
              </ProtectedRoute>
            } />

            <Route path="/my-ratings" element={
              <ProtectedRoute allowedRoles={['user']}>
                <MyRatings />
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfileSettings />
              </ProtectedRoute>
            } />

            <Route path="/change-password" element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            } />

            <Route path="/stores" element={
              <ProtectedRoute allowedRoles={['user']}>
                <StoreListWrapper />
              </ProtectedRoute>
            } />

            {/* Default route */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

// Create a wrapper component for StoreList
function StoreListWrapper() {
  const handleRate = (store) => {
    console.log('Rating store:', store);
  };

  const mockStores = [
    {
      id: 1,
      name: "Fashion Store",
      category: "Clothing",
      location: "123 Main St, City",
      avgRating: 4.2,
      totalRatings: 15
    }
  ];

  return <StoreList stores={mockStores} onRate={handleRate} />;
}

export default App;