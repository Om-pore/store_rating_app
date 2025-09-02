// frontend/src/components/user/MyRatings.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import '../../styles/MyRatings.css';

const MyRatings = () => {
  const { currentUser } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalRatings: 0
  });

  useEffect(() => {
    fetchRatingHistory();
  }, [pagination.page]);

  const fetchRatingHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userService.getRatingHistory(pagination.page, pagination.limit);
      
      setRatings(response.ratings);
      setPagination(prev => ({
        ...prev,
        totalPages: response.totalPages,
        totalRatings: response.totalRatings
      }));
    } catch (err) {
      setError('Failed to fetch rating history');
      console.error('Error fetching ratings:', err);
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
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? 'star filled' : 'star empty'}>
          ★
        </span>
      );
    }
    return <div className="stars-container">{stars}</div>;
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  if (loading && pagination.page === 1) {
    return (
      <div className="my-ratings-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your ratings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-ratings-container">
      <div className="ratings-header">
        <h2>My Ratings</h2>
        <p>View your rating history and feedback</p>
      </div>

      {error && (
        <div className="error-alert">
          {error}
          <button onClick={fetchRatingHistory} className="retry-btn">
            Try Again
          </button>
        </div>
      )}

      {ratings.length === 0 ? (
        <div className="no-ratings">
          <div className="no-ratings-icon">⭐</div>
          <h3>No Ratings Yet</h3>
          <p>You haven't rated any stores yet. Start exploring and share your feedback!</p>
          <button 
            onClick={() => window.location.href = '/stores'}
            className="btn btn-primary"
          >
            Browse Stores
          </button>
        </div>
      ) : (
        <>
          <div className="ratings-summary">
            <p>Total Ratings: <strong>{pagination.totalRatings}</strong></p>
          </div>

          <div className="ratings-list">
            {ratings.map((rating) => (
              <div key={rating.id} className="rating-card">
                <div className="rating-header">
                  <h4 className="store-name">{rating.Store?.name || 'Unknown Store'}</h4>
                  <div className="rating-value">{rating.rating}/5</div>
                </div>
                
                <div className="rating-details">
                  {renderRatingStars(rating.rating)}
                  <span className="rating-date">{formatDate(rating.created_at)}</span>
                </div>
                
                {rating.Store?.address && (
                  <p className="store-address">📍 {rating.Store.address}</p>
                )}
                
                {rating.comment && (
                  <div className="rating-comment">
                    <p>"{rating.comment}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="pagination-controls">
              <button
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
                className="pagination-btn"
              >
                Previous
              </button>
              
              <span className="pagination-info">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              
              <button
                disabled={pagination.page === pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyRatings;