import React, { useState, useEffect } from 'react';
import api from '../api/api';
import '../styles/JobRatings.css';

const JobRatings = ({ jobId }) => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    loadRatings();
  }, [jobId]);

  const loadRatings = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/ratings/job/${jobId}`);
      setRatings(response.data.data || []);
      
      // Calculate average
      if (response.data.data && response.data.data.length > 0) {
        const sum = response.data.data.reduce((acc, r) => acc + r.rating, 0);
        setAverageRating((sum / response.data.data.length).toFixed(1));
        setTotalRatings(response.data.data.length);
      }
    } catch (error) {
      console.error('Error loading ratings:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="stars-display">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? 'star filled' : 'star'}>
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="ratings-loading">Loading ratings...</div>;
  }

  return (
    <div className="job-ratings-container">
      <div className="ratings-header">
        <h3>⭐ Job Ratings & Reviews</h3>
        {totalRatings > 0 && (
          <div className="average-rating">
            <div className="rating-number">{averageRating}</div>
            {renderStars(Math.round(averageRating))}
            <div className="rating-count">({totalRatings} {totalRatings === 1 ? 'review' : 'reviews'})</div>
          </div>
        )}
      </div>

      {ratings.length === 0 ? (
        <div className="no-ratings">
          <p>No ratings yet. Be the first to rate this job!</p>
        </div>
      ) : (
        <div className="ratings-list">
          {ratings.map((rating) => (
            <div key={rating.id} className="rating-item">
              <div className="rating-item-header">
                <div className="reviewer-info">
                  {rating.profile_image ? (
                    <img src={rating.profile_image} alt={rating.seeker_name} className="reviewer-avatar" />
                  ) : (
                    <div className="reviewer-avatar-placeholder">
                      {rating.seeker_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="reviewer-name">{rating.seeker_name}</div>
                    <div className="rating-date">
                      {new Date(rating.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
                {renderStars(rating.rating)}
              </div>
              {rating.review && (
                <div className="rating-review">
                  <p>{rating.review}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobRatings;
