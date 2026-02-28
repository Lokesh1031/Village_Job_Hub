import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/api';
import './ComplaintsManagement.css';

const ComplaintsManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    complaintType: 'all',
    priority: 'all',
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    high: 0,
  });
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    loadComplaints();
    loadStats();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [complaints, filters]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      let response;
      
      if (user.role === 'admin') {
        response = await api.get('/complaints/all');
      } else {
        response = await api.get('/complaints/my');
      }
      
      setComplaints(response.data.data || []);
    } catch (error) {
      console.error('Error loading complaints:', error);
      alert('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    if (user.role !== 'admin') return;
    
    try {
      const response = await api.get('/complaints/stats');
      setStats(response.data.data || stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...complaints];

    if (filters.status !== 'all') {
      filtered = filtered.filter(c => c.status === filters.status);
    }

    if (filters.complaintType !== 'all') {
      filtered = filtered.filter(c => c.complaint_type === filters.complaintType);
    }

    if (filters.priority !== 'all') {
      filtered = filtered.filter(c => c.priority === filters.priority);
    }

    setFilteredComplaints(filtered);
  };

  const handleViewDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setAdminNotes(complaint.admin_notes || '');
    setShowModal(true);
  };

  const handleUpdateStatus = async (complaintId, newStatus) => {
    if (user.role !== 'admin') return;

    try {
      await api.patch(`/complaints/${complaintId}/status`, {
        status: newStatus,
        adminNotes: adminNotes,
      });

      alert('Complaint status updated successfully');
      loadComplaints();
      loadStats();
      setShowModal(false);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update complaint status');
    }
  };

  const handleDeleteComplaint = async (complaintId) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;

    try {
      await api.delete(`/complaints/${complaintId}`);
      alert('Complaint deleted successfully');
      loadComplaints();
      loadStats();
      setShowModal(false);
    } catch (error) {
      console.error('Error deleting complaint:', error);
      alert('Failed to delete complaint');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { label: 'Pending', className: 'badge-warning' },
      investigating: { label: 'Investigating', className: 'badge-info' },
      resolved: { label: 'Resolved', className: 'badge-success' },
      closed: { label: 'Closed', className: 'badge-secondary' },
    };
    const badge = badges[status] || badges.pending;
    return <span className={`status-badge ${badge.className}`}>{badge.label}</span>;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: { label: 'Low', className: 'priority-low' },
      medium: { label: 'Medium', className: 'priority-medium' },
      high: { label: 'High', className: 'priority-high' },
    };
    const badge = badges[priority] || badges.medium;
    return <span className={`priority-badge ${badge.className}`}>{badge.label}</span>;
  };

  const getComplaintTypeLabel = (type) => {
    const types = {
      'job_issue': 'Job Issue',
      'user_behavior': 'User Behavior',
      'payment_dispute': 'Payment Dispute',
      'fraud': 'Fraud',
      'technical': 'Technical Issue',
      'other': 'Other',
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className="complaints-loading">
        <div className="spinner"></div>
        <p>Loading complaints...</p>
      </div>
    );
  }

  return (
    <div className="complaints-management">
      <div className="complaints-header">
        <div className="header-left">
          <button onClick={() => navigate(-1)} className="back-btn">
            ← Back
          </button>
          <h1>📢 Complaints Management</h1>
        </div>
      </div>

      {/* Statistics (Admin Only) */}
      {user.role === 'admin' && (
        <div className="complaints-stats">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>Total Complaints</h3>
              <p className="stat-number">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>Pending</h3>
              <p className="stat-number">{stats.pending}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔄</div>
            <div className="stat-content">
              <h3>In Progress</h3>
              <p className="stat-number">{stats.inProgress}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Resolved</h3>
              <p className="stat-number">{stats.resolved}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔴</div>
            <div className="stat-content">
              <h3>High Priority</h3>
              <p className="stat-number">{stats.high}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="complaints-filters">
        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Type:</label>
          <select
            value={filters.complaintType}
            onChange={(e) => setFilters({ ...filters, complaintType: e.target.value })}
          >
            <option value="all">All Types</option>
            <option value="job-posting">Job Posting Issue</option>
            <option value="employer-behavior">Employer Behavior</option>
            <option value="payment-issue">Payment Issue</option>
            <option value="technical-issue">Technical Issue</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Priority:</label>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <button onClick={loadComplaints} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {/* Complaints List */}
      <div className="complaints-list">
        {filteredComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>📭 No complaints found</p>
          </div>
        ) : (
          <div className="complaints-table-container">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>#{complaint.id}</td>
                    <td className="subject-cell">
                      <div className="subject-text">{complaint.subject}</div>
                    </td>
                    <td>{getComplaintTypeLabel(complaint.complaint_type)}</td>
                    <td>{getPriorityBadge(complaint.priority)}</td>
                    <td>{getStatusBadge(complaint.status)}</td>
                    <td>
                      <div className="user-info">
                        <span className="user-name">{complaint.user_name}</span>
                        <span className="user-email">{complaint.user_email}</span>
                      </div>
                    </td>
                    <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => handleViewDetails(complaint)}
                        className="view-btn"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Details Modal */}
      {showModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📋 Complaint Details</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <div className="detail-row">
                  <strong>Complaint ID:</strong>
                  <span>#{selectedComplaint.id}</span>
                </div>
                <div className="detail-row">
                  <strong>Status:</strong>
                  {getStatusBadge(selectedComplaint.status)}
                </div>
                <div className="detail-row">
                  <strong>Priority:</strong>
                  {getPriorityBadge(selectedComplaint.priority)}
                </div>
                <div className="detail-row">
                  <strong>Type:</strong>
                  <span>{getComplaintTypeLabel(selectedComplaint.complaint_type)}</span>
                </div>
                <div className="detail-row">
                  <strong>Submitted By:</strong>
                  <span>
                    {selectedComplaint.user_name} ({selectedComplaint.user_email})
                  </span>
                </div>
                <div className="detail-row">
                  <strong>Date:</strong>
                  <span>
                    {new Date(selectedComplaint.created_at).toLocaleString()}
                  </span>
                </div>
                {selectedComplaint.job_title && (
                  <div className="detail-row">
                    <strong>Related Job:</strong>
                    <span>{selectedComplaint.job_title}</span>
                  </div>
                )}
              </div>

              <div className="detail-section">
                <h3>Subject</h3>
                <p>{selectedComplaint.subject}</p>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p className="description-text">{selectedComplaint.description}</p>
              </div>

              {user.role === 'admin' && (
                <>
                  <div className="detail-section">
                    <h3>Admin Notes</h3>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add notes about this complaint..."
                      rows="4"
                      className="admin-notes-input"
                    />
                  </div>

                  <div className="detail-section">
                    <h3>Update Status</h3>
                    <div className="status-buttons">
                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedComplaint.id, 'pending')
                        }
                        className="status-btn btn-pending"
                      >
                        Mark as Pending
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedComplaint.id, 'investigating')
                        }
                        className="status-btn btn-progress"
                      >
                        Mark as Investigating
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedComplaint.id, 'resolved')
                        }
                        className="status-btn btn-resolved"
                      >
                        Mark as Resolved
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedComplaint.id, 'closed')
                        }
                        className="status-btn btn-closed"
                      >
                        Close Complaint
                      </button>
                    </div>
                  </div>

                  <div className="detail-section">
                    <button
                      onClick={() => handleDeleteComplaint(selectedComplaint.id)}
                      className="delete-btn"
                    >
                      🗑️ Delete Complaint
                    </button>
                  </div>
                </>
              )}

              {selectedComplaint.admin_notes && (
                <div className="detail-section admin-notes-display">
                  <h3>Previous Admin Notes</h3>
                  <p>{selectedComplaint.admin_notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintsManagement;
