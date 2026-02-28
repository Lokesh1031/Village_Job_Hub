import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import '../styles/MyApplicationsPage.css';

const MyApplicationsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'accepted', 'rejected', 'shortlisted'

  useEffect(() => {
    if (!user || user.role !== 'seeker') {
      navigate('/login');
      return;
    }
    loadApplications();
  }, [user, navigate]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const response = await api.get('/applications/my');
      setApplications(response.data.data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      accepted: { icon: '✅', label: 'Accepted', color: '#10B981' },
      rejected: { icon: '❌', label: 'Rejected', color: '#EF4444' },
      shortlisted: { icon: '⭐', label: 'Shortlisted', color: '#F59E0B' },
      pending: { icon: '⏳', label: 'Pending', color: '#6B7280' },
      under_review: { icon: '👀', label: 'Under Review', color: '#8B5CF6' },
    };

    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span className="status-badge" style={{ backgroundColor: config.color }}>
        {config.icon} {config.label}
      </span>
    );
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  const statusCounts = {
    all: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    accepted: applications.filter(a => a.status === 'accepted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
  };

  if (loading) {
    return (
      <div className="applications-page-container">
        <div className="loading">⏳ Loading your applications...</div>
      </div>
    );
  }

  return (
    <div className="applications-page-container">
      <div className="applications-header">
        <h1>📋 My Job Applications</h1>
        <button onClick={() => navigate('/seeker-dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-container">
        <div className="stat-card all">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>Total Applications</h3>
            <div className="stat-value">{statusCounts.all}</div>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>Pending</h3>
            <div className="stat-value">{statusCounts.pending}</div>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Accepted</h3>
            <div className="stat-value">{statusCounts.accepted}</div>
          </div>
        </div>
        <div className="stat-card shortlisted">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Shortlisted</h3>
            <div className="stat-value">{statusCounts.shortlisted}</div>
          </div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>Rejected</h3>
            <div className="stat-value">{statusCounts.rejected}</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          📋 All ({statusCounts.all})
        </button>
        <button
          className={filter === 'pending' ? 'active' : ''}
          onClick={() => setFilter('pending')}
        >
          ⏳ Pending ({statusCounts.pending})
        </button>
        <button
          className={filter === 'accepted' ? 'active' : ''}
          onClick={() => setFilter('accepted')}
        >
          ✅ Accepted ({statusCounts.accepted})
        </button>
        <button
          className={filter === 'shortlisted' ? 'active' : ''}
          onClick={() => setFilter('shortlisted')}
        >
          ⭐ Shortlisted ({statusCounts.shortlisted})
        </button>
        <button
          className={filter === 'rejected' ? 'active' : ''}
          onClick={() => setFilter('rejected')}
        >
          ❌ Rejected ({statusCounts.rejected})
        </button>
      </div>

      {/* Applications List */}
      <div className="applications-content">
        {filteredApplications.length === 0 ? (
          <div className="no-applications">
            <div className="no-applications-icon">📭</div>
            <h3>No applications {filter !== 'all' ? `(${filter})` : ''}</h3>
            <p>Start applying to jobs to see them here!</p>
            <button onClick={() => navigate('/seeker-dashboard')} className="browse-jobs-btn">
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="applications-list">
            {filteredApplications.map((app) => (
              <div key={app.id} className={`application-card ${app.status}`}>
                <div className="application-header">
                  <h3 className="job-title">💼 {app.job_title}</h3>
                  {getStatusBadge(app.status)}
                </div>

                <div className="application-details">
                  <div className="detail-row">
                    <span className="label">🏢 Company:</span>
                    <span className="value">{app.employer_name || 'Not specified'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📅 Applied On:</span>
                    <span className="value">{new Date(app.applied_date).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📍 Location:</span>
                    <span className="value">
                      {app.location_city && app.location_state
                        ? `${app.location_city}, ${app.location_state}`
                        : app.location_state || app.location_city || 'Not specified'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">💰 Salary:</span>
                    <span className="value">
                      {app.salary_min && app.salary_max
                        ? `₹${app.salary_min.toLocaleString()} - ₹${app.salary_max.toLocaleString()}`
                        : 'Negotiable'}
                    </span>
                  </div>
                </div>

                <div className="application-actions">
                  <button
                    className="view-job-btn"
                    onClick={() => navigate(`/job/${app.job_id}`)}
                  >
                    👁️ View Job Details
                  </button>
                  
                  {app.status === 'accepted' && (
                    <button
                      className="rate-btn"
                      onClick={() => navigate(`/job/${app.job_id}`)}
                    >
                      ⭐ Rate Job & Employer
                    </button>
                  )}
                </div>

                {app.status === 'accepted' && (
                  <div className="success-message">
                    🎉 Congratulations! You can now rate this job and the employer.
                  </div>
                )}

                {app.status === 'shortlisted' && (
                  <div className="info-message">
                    👀 You're on the shortlist! The employer is considering your application.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplicationsPage;
