import React, { useState, useEffect } from 'react';
import api from '../api/api';
import '../styles/EmployerRatingsDisplay.css';

const EmployerRatingsDisplay = ({ employerId, employerName }) => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    loadRatings();
  }, [employerId]);

  const loadRatings = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/employer-ratings/employer/${employerId}`);
      setRatings(response.data.data.ratings || []);
      setAverageRating(response.data.data.average_rating || 0);
      setTotalRatings(response.data.data.total_ratings || 0);
    } catch (error) {
      console.error('Error loading employer ratings:', error);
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
    return <div className="employer-ratings-loading">Loading employer ratings...</div>;
  }

  return (
    <div className="employer-ratings-container">
      <div className="employer-ratings-header">
        <h3>👤 Employer Ratings for {employerName}</h3>
        {totalRatings > 0 && (
          <div className="average-rating-box">
            <div className="rating-number">{averageRating}</div>
            {renderStars(Math.round(averageRating))}
            <div className="rating-count">({totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'})</div>
          </div>
        )}
      </div>

      {ratings.length === 0 ? (
        <div className="no-ratings">
          <p>No employer ratings yet. Be the first to rate this employer!</p>
        </div>
      ) : (
        <div className="employer-ratings-list">
          {ratings.map((rating) => (
            <div key={rating.id} className="employer-rating-item">
              <div className="employer-rating-item-header">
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
                    <div className="job-title">Job: {rating.job_title}</div>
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

export default EmployerRatingsDisplay;
