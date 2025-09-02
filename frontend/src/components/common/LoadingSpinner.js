import React from 'react';
import '../../styles/LoadingSpinner.css';

const LoadingSpinner = ({ size = 'medium', className = '' }) => {
  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return 'spinner-small';
      case 'medium':
        return 'spinner-medium';
      case 'large':
        return 'spinner-large';
      default:
        return 'spinner-medium';
    }
  };

  return (
    <div className={`loading-spinner-container ${className}`}>
      <div className={`loading-spinner ${getSizeClass()}`}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;