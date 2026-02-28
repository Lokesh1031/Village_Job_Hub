import React, { useState, useEffect } from 'react';
import api from '../api/api';
import '../styles/EmployerRatingModal.css';

const EmployerRatingModal = ({ jobId, employerId, employerName, onClose, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingRating, setExistingRating] = useState(null);

  useEffect(() => {
    loadExistingRating();
  }, [jobId, employerId]);

  const loadExistingRating = async () => {
    try {
      const response = await api.get(`/employer-ratings/seeker/${employerId}/${jobId}`);
      if (response.data.data) {
        setExistingRating(response.data.data);
        setRating(response.data.data.rating);
        setReview(response.data.data.review || '');
      }
    } catch (error) {
      console.error('Error loading existing employer rating:', error);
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
      await api.post('/employer-ratings', {
        employer_id: employerId,
        job_id: jobId,
        rating,
        review
      });

      alert(existingRating ? 'Employer rating updated successfully!' : 'Employer rating submitted successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error submitting employer rating:', error);
      alert(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingRating) return;
    
    if (!window.confirm('Are you sure you want to delete your employer rating?')) {
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/employer-ratings/${existingRating.id}`);
      alert('Employer rating deleted successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error deleting employer rating:', error);
      alert('Failed to delete rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employer-rating-modal-overlay" onClick={onClose}>
      <div className="employer-rating-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="employer-rating-modal-header">
          <h2>{existingRating ? 'Update Employer Rating' : 'Rate the Employer'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="employer-rating-modal-body">
          <h3 className="employer-name">👤 {employerName}</h3>
          <p className="rating-description">
            How was your experience working with this employer?
          </p>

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
                 rating === 1 ? 'Very Poor Experience' :
                 rating === 2 ? 'Poor Experience' :
                 rating === 3 ? 'Average Experience' :
                 rating === 4 ? 'Good Experience' :
                 'Excellent Experience!'}
              </p>
            </div>

            <div className="review-container">
              <label htmlFor="employer-review">Your Review (Optional):</label>
              <textarea
                id="employer-review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience with this employer... (Was the employer professional? Good communication? Payment on time?)"
                rows="5"
              />
            </div>

            <div className="employer-rating-modal-actions">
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

export default EmployerRatingModal;
