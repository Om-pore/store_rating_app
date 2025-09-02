import React, { useState } from 'react';

const RatingModal = ({ show, handleClose, handleSave, initialRating = 0, initialComment = '' }) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  // Reset form when modal is opened/closed
  React.useEffect(() => {
    if (show) {
      setRating(initialRating);
      setComment(initialComment);
    }
  }, [show, initialRating, initialComment]);

  const saveRating = () => {
    if (rating === 0) {
      alert('Please select a rating before submitting.');
      return;
    }
    handleSave({ rating, comment });
  };

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Rate This Store</h3>
          <button className="close-button" onClick={handleClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label>Rating</label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  onClick={() => setRating(star)}
                  className={`star ${star <= rating ? 'selected' : ''}`}
                >
                  ★
                </span>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="comment">Comment (Optional)</label>
            <textarea
              id="comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your feedback..."
              className="comment-textarea"
            />
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={saveRating}>
            Submit Rating
          </button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;