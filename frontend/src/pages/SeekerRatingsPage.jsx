import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import '../styles/SeekerRatingsPage.css';

const SeekerRatingsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myJobRatings, setMyJobRatings] = useState([]);
  const [myEmployerRatings, setMyEmployerRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' or 'employers'

  useEffect(() => {
    if (!user || user.role !== 'seeker') {
      navigate('/login');
      return;
    }
    loadRatings();
  }, [user, navigate]);

  const loadRatings = async () => {
    setLoading(true);
    try {
      // Load job ratings given by this seeker
      const jobRatingsRes = await api.get('/ratings/my-ratings');
      setMyJobRatings(jobRatingsRes.data.data || []);

      // Load employer ratings given by this seeker
      const employerRatingsRes = await api.get('/employer-ratings/my-given');
      setMyEmployerRatings(employerRatingsRes.data.data || []);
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
    return (
      <div className="seeker-ratings-page-container">
        <div className="loading">⏳ Loading your ratings...</div>
      </div>
    );
  }

  return (
    <div className="seeker-ratings-page-container">
      <div className="ratings-header">
        <h1>📝 My Submitted Ratings</h1>
        <button onClick={() => navigate('/seeker-dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {/* Overall Statistics */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">💼</div>
          <div className="stat-content">
            <h3>Job Ratings Given</h3>
            <div className="stat-value">{myJobRatings.length}</div>
            <div className="stat-label">ratings submitted</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-content">
            <h3>Employer Ratings Given</h3>
            <div className="stat-value">{myEmployerRatings.length}</div>
            <div className="stat-label">ratings submitted</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={activeTab === 'jobs' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('jobs')}
        >
          💼 Job Ratings ({myJobRatings.length})
        </button>
        <button
          className={activeTab === 'employers' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('employers')}
        >
          👤 Employer Ratings ({myEmployerRatings.length})
        </button>
      </div>

      {/* Job Ratings Tab */}
      {activeTab === 'jobs' && (
        <div className="ratings-content">
          <h2>Your Job Ratings</h2>
          {myJobRatings.length === 0 ? (
            <div className="no-ratings">
              <p>📭 You haven't rated any jobs yet</p>
              <p className="subtitle">After applying and completing a job, you can rate your experience</p>
            </div>
          ) : (
            <div className="ratings-list">
              {myJobRatings.map((rating) => (
                <div key={rating.id} className="rating-card job-rating">
                  <div className="rating-header">
                    <div className="rating-info">
                      <div className="job-title">💼 {rating.job_title}</div>
                      <div className="employer-name">🏢 {rating.employer_name}</div>
                    </div>
                    <div className="rating-date">
                      {new Date(rating.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="rating-stars">
                    {renderStars(rating.rating)}
                    <span className="rating-number">{rating.rating}/5</span>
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
      )}

      {/* Employer Ratings Tab */}
      {activeTab === 'employers' && (
        <div className="ratings-content">
          <h2>Your Employer Ratings</h2>
          {myEmployerRatings.length === 0 ? (
            <div className="no-ratings">
              <p>📭 You haven't rated any employers yet</p>
              <p className="subtitle">After working with an employer, you can rate your experience</p>
            </div>
          ) : (
            <div className="ratings-list">
              {myEmployerRatings.map((rating) => (
                <div key={rating.id} className="rating-card employer-rating">
                  <div className="rating-header">
                    <div className="rating-info">
                      <div className="employer-name">👤 {rating.employer_name}</div>
                      <div className="job-title">📋 {rating.job_title}</div>
                    </div>
                    <div className="rating-date">
                      {new Date(rating.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="rating-stars">
                    {renderStars(rating.rating)}
                    <span className="rating-number">{rating.rating}/5</span>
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
      )}
    </div>
  );
};

export default SeekerRatingsPage;
