import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../styles/UserDashboard.css';
import { userService } from '../../services/userService';

const UserDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      setLoading(true);
      const stats = await userService.getUserStats();
      setUserStats(stats);
    } catch (err) {
      setError('Failed to load user statistics');
      console.error('Error fetching user stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <h2>User Dashboard</h2>
        {currentUser && (
          <p className="welcome-message">Welcome back, {currentUser.name || currentUser.email}!</p>
        )}
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      ) : error ? (
        <div className="error-alert">
          {error}
        </div>
      ) : (
        <>
          {currentUser ? (
            <div className="user-info-card">
              <div className="user-avatar">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : currentUser.email.charAt(0).toUpperCase()}
              </div>
              <div className="user-details">
                <h3>{currentUser.name || 'User'}</h3>
                <p className="user-email">{currentUser.email}</p>
                {currentUser.address && (
                  <p className="user-address">📍 {currentUser.address}</p>
                )}

                {/* User Stats */}
                {userStats && (
                  <div className="user-stats">
                    <div className="stat-item">
                      <span className="stat-label">Total Ratings </span>
                      <span className="stat-number">{userStats.totalRatings}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Average Rating Given </span>
                      <span className="stat-number">
                        {typeof userStats.averageRatingGiven === 'number'
                          ? userStats.averageRatingGiven.toFixed(1)
                          : userStats.averageRatingGiven}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="no-user-message">
              <p>No user information available</p>
            </div>
          )}

          <div className="dashboard-actions">
            <div className="action-grid">
              <div className="action-card" onClick={() => navigate('/stores')}>
                <div className="action-icon">🏪</div>
                <h4>Browse Stores</h4>
                <p>Discover and rate stores</p>
              </div>

              <div className="action-card" onClick={() => navigate('/my-ratings')}>
                <div className="action-icon">⭐</div>
                <h4>My Ratings</h4>
                <p>View your rating history</p>
                {userStats && userStats.totalRatings > 0 && (
                  <span className="badge">{userStats.totalRatings}</span>
                )}
              </div>


              <div className="action-card" onClick={() => navigate('/profile')}>
                <div className="action-icon">⚙️</div>
                <h4>Account Settings</h4>
                <p>Manage your profile</p>
              </div>

              <div className="action-card logout-card" onClick={handleLogout}>
                <div className="action-icon">🚪</div>
                <h4>Log Out</h4>
                <p>Sign out of your account</p>
              </div>
            </div>
          </div>

          {/* Recent Ratings */}
          {userStats && userStats.recentRatings && userStats.recentRatings.length > 0 && (
            <div className="recent-ratings">
              <h3>Recent Ratings</h3>
              <div className="ratings-list">
                {userStats.recentRatings.slice(0, 3).map((rating) => (
                  <div key={rating.id} className="recent-rating-item">
                    <div className="store-name">{rating.Store?.name || 'Unknown Store'}</div>
                    <div className="rating-value">{rating.rating} ★</div>
                    <div className="rating-date">
                      {new Date(rating.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
              {userStats.recentRatings.length > 3 && (
                <button
                  onClick={() => navigate('/my-ratings')}
                  className="view-all-btn"
                >
                  View All Ratings
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserDashboard;