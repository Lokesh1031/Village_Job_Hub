import React, { useState, useEffect } from 'react';
import api from '../api/api';
import '../styles/RatingModal.css';

const RatingModal = ({ jobId, employerId, jobTitle, onClose, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingRating, setExistingRating] = useState(null);

  useEffect(() => {
    loadExistingRating();
  }, [jobId]);

  const loadExistingRating = async () => {
    try {
      const response = await api.get(`/ratings/seeker/${jobId}`);
      if (response.data.data) {
        setExistingRating(response.data.data);
        setRating(response.data.data.rating);
        setReview(response.data.data.review || '');
      }
    } catch (error) {
      console.error('Error loading existing rating:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setLoading(true);
    try {
      await api.post('/ratings', {
        job_id: jobId,
        employer_id: employerId,
        rating,
        review
      });

      alert(existingRating ? 'Rating updated successfully!' : 'Rating submitted successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingRating) return;
    
    if (!window.confirm('Are you sure you want to delete your rating?')) {
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/ratings/${existingRating.id}`);
      alert('Rating deleted successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error deleting rating:', error);
      alert('Failed to delete rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rating-modal-overlay" onClick={onClose}>
      <div className="rating-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="rating-modal-header">
          <h2>{existingRating ? 'Update Your Rating' : 'Rate This Job'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="rating-modal-body">
          <h3 className="job-title">{jobTitle}</h3>

          <form onSubmit={handleSubmit}>
            <div className="rating-stars-container">
              <label>Your Rating:</label>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`star ${star <= (hoverRating || rating) ? 'filled' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="rating-text">
                {rating === 0 ? 'Select a rating' : 
                 rating === 1 ? 'Poor' :
                 rating === 2 ? 'Fair' :
                 rating === 3 ? 'Good' :
                 rating === 4 ? 'Very Good' :
                 'Excellent'}
              </p>
            </div>

            <div className="review-container">
              <label htmlFor="review">Your Review (Optional):</label>
              <textarea
                id="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience with this job..."
                rows="4"
              />
            </div>

            <div className="rating-modal-actions">
              <button
                type="submit"
                className="submit-btn"
                disabled={loading || rating === 0}
              >
                {loading ? 'Submitting...' : existingRating ? 'Update Rating' : 'Submit Rating'}
              </button>
              
              {existingRating && (
                <button
                  type="button"
                  className="delete-btn"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  Delete Rating
                </button>
              )}
              
              <button
                type="button"
                className="cancel-btn"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;
