import React, { useState, useEffect } from 'react';
import '../../styles/StoreOwnerDashboard.css';
import { storeOwnerService } from '../../services/storeOwnerService';
import { useAuth } from '../../contexts/AuthContext';

const StoreOwnerDashboard = () => {
  const [stats, setStats] = useState({
    totalStores: 0,
    totalRatings: 0,
    overallAverageRating: 0,
    stores: []
  });
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [statsResponse, ratingsResponse] = await Promise.all([
        storeOwnerService.getStoreStats(),
        storeOwnerService.getStoreRatings(1, 5) // Get only 5 recent ratings
      ]);
      
      setStats(statsResponse);
      setRatings(ratingsResponse.ratings || []);
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star full">★</span>);
    }

    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">★</span>);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="store-owner-dashboard">
      <h2>Store Owner Dashboard</h2>
      <p className="welcome-message">Welcome back, {currentUser?.name}!</p>

      {error && (
        <div className="error-alert">
          {error}
          <button onClick={fetchDashboardData} className="retry-btn">
            Try Again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon">👥</div>
          <div className="card-content">
            <h3>{stats.totalRatings}</h3>
            <p>Total Ratings Received</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">⭐</div>
          <div className="card-content">
            <h3>{stats.overallAverageRating.toFixed(1)}</h3>
            <p>Average Rating</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">🏪</div>
          <div className="card-content">
            <h3>{stats.totalStores}</h3>
            <p>Total Stores</p>
          </div>
        </div>
      </div>

      {/* Store Details */}
      {stats.stores.length > 0 && (
        <div className="store-performance">
          <h3>Store Performance</h3>
          <div className="stores-grid">
            {stats.stores.map((store) => (
              <div className="store-card" key={store.id}>
                <h4>{store.name}</h4>
                <div className="store-stats">
                  <span className="rating-count">{store.totalRatings} ratings</span>
                  <span className="average-rating">{store.averageRating.toFixed(1)}</span>
                  <div className="stars-container">
                    {renderRatingStars(store.averageRating)}
                  </div>
                </div>
                <div className="store-info">
                  <p>{store.email}</p>
                  <p className="store-address">{store.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Ratings */}
      <div className="ratings-section">
        <h3>Recent Customer Ratings</h3>
        
        {ratings.length === 0 ? (
          <div className="empty-state">
            <p>No ratings received yet</p>
          </div>
        ) : (
          <div className="ratings-grid">
            {ratings.map((rating) => (
              <div key={rating.id} className="rating-card">
                <div className="rating-header">
                  <div className="user-info">
                    <h4>{rating.User?.name || 'Unknown User'}</h4>
                    <p>{rating.User?.email || 'N/A'}</p>
                  </div>
                  <div className="rating-value">
                    <span className={`rating-badge ${
                      rating.rating >= 4 ? 'high' : 
                      rating.rating >= 3 ? 'medium' : 'low'
                    }`}>
                      {rating.rating}
                    </span>
                  </div>
                </div>
                <div className="stars-container">
                  {renderRatingStars(rating.rating)}
                </div>
                {rating.comment && (
                  <div className="rating-comment">
                    <p>"{rating.comment}"</p>
                  </div>
                )}
                <div className="rating-footer">
                  <span className="rating-date">{formatDate(rating.created_at)} |</span>
                  <span className="store-name"> {rating.Store?.name}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;