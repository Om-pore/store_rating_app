import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RatingModal from '../user/RatingModal';
import '../../styles/StoreList.css';
import { userService } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';

const StoreList = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStores, setFilteredStores] = useState([]);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [userRatings, setUserRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalStores: 0
  });

  // Fetch stores from API
  useEffect(() => {
    fetchStores();
  }, [pagination.page, pagination.limit, searchTerm]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userService.getAllStores(
        pagination.page, 
        pagination.limit, 
        searchTerm
      );
      
      setStores(response.stores);
      setFilteredStores(response.stores);
      setPagination(prev => ({
        ...prev,
        totalPages: response.totalPages,
        totalStores: response.totalStores
      }));
      
      // Create user ratings map from the response
      const ratingsMap = {};
      response.stores.forEach(store => {
        if (store.userRating !== null) {
          ratingsMap[store.id] = {
            rating: store.userRating,
            date: new Date().toISOString()
          };
        }
      });
      setUserRatings(ratingsMap);
      
    } catch (err) {
      setError('Failed to fetch stores');
      console.error('Error fetching stores:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRateClick = (store) => {
    setSelectedStore(store);
    setShowRatingModal(true);
  };

  const handleCloseModal = () => {
    setShowRatingModal(false);
    setSelectedStore(null);
  };

  const handleSaveRating = async (ratingData) => {
    if (selectedStore) {
      try {
        // Save rating to backend API
        const response = await userService.submitRating(
          selectedStore.id,
          ratingData.rating,
          ratingData.comment
        );

        // Update local state with the new rating
        const newUserRatings = {
          ...userRatings,
          [selectedStore.id]: {
            rating: ratingData.rating,
            comment: ratingData.comment,
            date: new Date().toISOString()
          }
        };
        
        setUserRatings(newUserRatings);
        
        // Refresh stores to get updated average ratings
        fetchStores();

      } catch (error) {
        console.error('Error saving rating:', error);
        alert('Failed to save rating. Please try again.');
      }
    }
    
    handleCloseModal();
  };

  const getUserRatingForStore = (storeId) => {
    return userRatings[storeId];
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchStores();
  };

  if (loading && pagination.page === 1) {
    return (
      <div className="store-list-container">
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Loading stores...</p>
        </div>
      </div>
    );
  }

  if (error && pagination.page === 1) {
    return (
      <div className="store-list-container">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchStores} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (stores.length === 0 && !searchTerm) {
    return (
      <div className="store-list-container">
        <div className="no-stores-message">
          <h3>No stores available</h3>
          <p>There are currently no stores to display.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="store-list-container">
      <div className="store-list-header">
        <h2>Browse Stores</h2>
        <p>Discover and rate your favorite stores</p>
      </div>

      <form onSubmit={handleSearchSubmit} className="search-container">
        <input
          type="text"
          placeholder="Search stores by name, address, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-button">
          Search
        </button>
        {searchTerm && (
          <button 
            type="button" 
            onClick={() => {
              setSearchTerm('');
              setPagination(prev => ({ ...prev, page: 1 }));
            }} 
            className="clear-search-button"
          >
            Clear
          </button>
        )}
      </form>

      <div className="stores-grid">
        {filteredStores.map((store) => {
          const userRating = getUserRatingForStore(store.id);
          
          return (
            <div key={store.id} className="store-card">
              <div className="store-card-header">
                <h3>{store.name}</h3>
                {store.category && (
                  <span className="store-category">{store.category}</span>
                )}
              </div>
              
              <div className="store-details">
                <p className="store-email">📧 {store.email}</p>
                <p className="store-address">📍 {store.address}</p>
                
                {store.owner && (
                  <p className="store-owner">👤 Owner: {store.owner.name}</p>
                )}
                
                {/* Display average rating if available */}
                {store.averageRating && store.averageRating !== 'No ratings yet' && (
                  <div className="store-rating">
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`star ${star <= Math.floor(store.averageRating) ? 'filled' : ''}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="rating-value">
                      {store.averageRating}/5
                    </span>
                  </div>
                )}
                
                {userRating && (
                  <div className="user-rating-badge">
                    <span>Your rating: {userRating.rating} ★</span>
                    {userRating.comment && (
                      <p className="user-comment-preview">"{userRating.comment}"</p>
                    )}
                  </div>
                )}
              </div>

              <div className="store-actions">
                {/* <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/stores/${store.id}`)}
                >
                  View Details
                </button> */}
                <button
                  className={`btn ${userRating ? 'btn-warning' : 'btn-secondary'}`}
                  onClick={() => handleRateClick(store)}
                >
                  {userRating ? 'Update Rating' : 'Rate Store'}
                </button>
              </div>
            </div>
          );
        })}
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

      {filteredStores.length === 0 && searchTerm && (
        <div className="no-results">
          <p>No stores found matching "{searchTerm}"</p>
          <button onClick={() => setSearchTerm('')} className="btn btn-clear">
            Clear search
          </button>
        </div>
      )}

      {/* Rating Modal */}
      {selectedStore && (
        <RatingModal
          show={showRatingModal}
          handleClose={handleCloseModal}
          handleSave={handleSaveRating}
          initialRating={getUserRatingForStore(selectedStore.id)?.rating || 0}
          initialComment={getUserRatingForStore(selectedStore.id)?.comment || ''}
        />
      )}
    </div>
  );
};

export default StoreList;