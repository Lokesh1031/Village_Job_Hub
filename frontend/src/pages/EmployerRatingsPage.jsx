import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import '../styles/EmployerRatingsPage.css';

const EmployerRatingsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myRatings, setMyRatings] = useState({ ratings: [], average_rating: 0, total_ratings: 0 });
  const [jobRatings, setJobRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('employer'); // 'employer' or 'jobs'

  useEffect(() => {
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }
    loadRatings();
  }, [user, navigate]);

  const loadRatings = async () => {
    setLoading(true);
    try {
      // Load employer ratings
      const employerRes = await api.get('/employer-ratings/my');
      setMyRatings(employerRes.data.data || { ratings: [], average_rating: 0, total_ratings: 0 });

      // Load job ratings for all employer's jobs
      const jobRatingsRes = await api.get('/ratings/employer-ratings');
      setJobRatings(jobRatingsRes.data.data || []);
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
      <div className="ratings-page-container">
        <div className="loading">⏳ Loading ratings...</div>
      </div>
    );
  }

  return (
    <div className="ratings-page-container">
      <div className="ratings-header">
        <h1>📊 My Ratings Dashboard</h1>
        <button onClick={() => navigate('/employer-dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {/* Overall Statistics */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Employer Rating</h3>
            <div className="stat-value">{parseFloat(myRatings.average_rating || 0).toFixed(2)}</div>
            <div className="stat-label">{myRatings.total_ratings} reviews</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💼</div>
          <div className="stat-content">
            <h3>Job Ratings</h3>
            <div className="stat-value">
              {jobRatings.length > 0
                ? (jobRatings.reduce((sum, j) => sum + parseFloat(j.average_rating || 0), 0) / jobRatings.length).toFixed(2)
                : '0.00'}
            </div>
            <div className="stat-label">{jobRatings.reduce((sum, j) => sum + j.total_ratings, 0)} reviews</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={activeTab === 'employer' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('employer')}
        >
          👤 Employer Ratings ({myRatings.total_ratings})
        </button>
        <button
          className={activeTab === 'jobs' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('jobs')}
        >
          💼 Job Ratings ({jobRatings.reduce((sum, j) => sum + j.total_ratings, 0)})
        </button>
      </div>

      {/* Employer Ratings Tab */}
      {activeTab === 'employer' && (
        <div className="ratings-content">
          <h2>Reviews About You as an Employer</h2>
          {myRatings.ratings.length === 0 ? (
            <div className="no-ratings">
              <p>📭 No employer ratings yet</p>
              <p className="subtitle">Job seekers who work with you can rate your professionalism</p>
            </div>
          ) : (
            <div className="ratings-list">
              {myRatings.ratings.map((rating) => (
                <div key={rating.id} className="rating-card employer-rating">
                  <div className="rating-header">
                    <div className="rating-user">
                      <div className="user-avatar">👤</div>
                      <div>
                        <div className="user-name">{rating.seeker_name}</div>
                        <div className="job-title">📋 {rating.job_title}</div>
                      </div>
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

      {/* Job Ratings Tab */}
      {activeTab === 'jobs' && (
        <div className="ratings-content">
          <h2>Reviews About Your Job Postings</h2>
          {jobRatings.length === 0 ? (
            <div className="no-ratings">
              <p>📭 No job ratings yet</p>
              <p className="subtitle">Job seekers can rate the quality of your job postings</p>
            </div>
          ) : (
            <div className="jobs-ratings-list">
              {jobRatings.map((job) => (
                <div key={job.id} className="job-ratings-section">
                  <div className="job-header">
                    <h3>💼 {job.title}</h3>
                    <div className="job-rating-summary">
                      {renderStars(Math.round(job.average_rating || 0))}
                      <span className="rating-number">
                        {parseFloat(job.average_rating || 0).toFixed(2)} ({job.total_ratings} reviews)
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerRatingsPage;
