import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import api from '../api/api';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    usersByRole: {},
    jobStats: { total: 0, active: 0, closed: 0 },
    applicationStats: { total: 0, pending: 0, accepted: 0, rejected: 0 },
    complaintStats: { total: 0, byStatus: {}, byPriority: {} },
    ratingStats: { jobRatings: { total: 0, average: 0 }, employerRatings: { total: 0, average: 0 } },
    jobsByCategory: [],
    recentActivity: { users: 0, jobs: 0, applications: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    loadStats();
  }, [user, navigate]);

  const loadStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data.data || stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={styles.container}>{t('Loading statistics...')}</div>;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1>{t('Admin Dashboard')}</h1>
          <p style={styles.subtitle}>{t('Monitor and manage your platform')}</p>
        </div>
        <div style={styles.headerButtons}>
          <button onClick={() => navigate('/complaints')} style={styles.complaintsBtn}>
            📢 {t('View Complaints')}
          </button>
          <button onClick={logout} style={styles.logoutBtn}>
            {t('Logout')}
          </button>
        </div>
      </header>

      <div style={styles.content}>
        {/* Main Statistics Grid */}
        <div style={styles.statsGrid}>
          {/* Total Users Card */}
          <div style={styles.statCard}>
            <div style={styles.statIcon}>👥</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.totalUsers}</h3>
              <p style={styles.statLabel}>{t('Total Users')}</p>
              <div style={styles.breakdown}>
                <span>{t('Admins')}: {stats.usersByRole.admin || 0}</span>
                <span>{t('Employers')}: {stats.usersByRole.employer || 0}</span>
                <span>{t('Seekers')}: {stats.usersByRole.seeker || 0}</span>
              </div>
              <div style={styles.recentTag}>+{stats.recentActivity.users} {t('this month')}</div>
            </div>
          </div>

          {/* Total Jobs Card */}
          <div style={styles.statCard}>
            <div style={styles.statIcon}>💼</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.totalJobs}</h3>
              <p style={styles.statLabel}>{t('Total Jobs')}</p>
              <div style={styles.breakdown}>
                <span>{t('Active')}: {stats.jobStats.active || 0}</span>
                <span>{t('Closed')}: {stats.jobStats.closed || 0}</span>
              </div>
              <div style={styles.recentTag}>+{stats.recentActivity.jobs} {t('this month')}</div>
            </div>
          </div>

          {/* Applications Card */}
          <div style={styles.statCard}>
            <div style={styles.statIcon}>📋</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.totalApplications}</h3>
              <p style={styles.statLabel}>{t('Applications')}</p>
              <div style={styles.breakdown}>
                <span>{t('Pending')}: {stats.applicationStats.pending || 0}</span>
                <span>{t('Accepted')}: {stats.applicationStats.accepted || 0}</span>
                <span>{t('Rejected')}: {stats.applicationStats.rejected || 0}</span>
              </div>
              <div style={styles.recentTag}>+{stats.recentActivity.applications} {t('this month')}</div>
            </div>
          </div>

          {/* Complaints Card */}
          <div style={styles.statCard}>
            <div style={styles.statIcon}>⚠️</div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{stats.totalComplaints}</h3>
              <p style={styles.statLabel}>{t('Complaints')}</p>
              <div style={styles.breakdown}>
                <span>{t('Pending')}: {stats.complaintStats.byStatus?.pending || 0}</span>
                <span>{t('In Progress')}: {stats.complaintStats.byStatus?.in_progress || 0}</span>
                <span>{t('Resolved')}: {stats.complaintStats.byStatus?.resolved || 0}</span>
              </div>
              <div style={{...styles.recentTag, backgroundColor: stats.pendingComplaints > 0 ? '#fee' : '#efe', color: stats.pendingComplaints > 0 ? '#c00' : '#060'}}>
                {stats.pendingComplaints} {t('need attention')}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Statistics */}
        <div style={styles.detailsGrid}>
          {/* Rating Statistics */}
          <div style={styles.detailCard}>
            <h3 style={styles.detailTitle}>⭐ {t('Rating Statistics')}</h3>
            <div style={styles.ratingStats}>
              <div style={styles.ratingItem}>
                <div style={styles.ratingLabel}>{t('Job Ratings')}</div>
                <div style={styles.ratingValue}>{stats.ratingStats.jobRatings.total} {t('ratings')}</div>
                <div style={styles.ratingAverage}>{t('Avg')}: {stats.ratingStats.jobRatings.average} ⭐</div>
              </div>
              <div style={styles.ratingItem}>
                <div style={styles.ratingLabel}>{t('Employer Ratings')}</div>
                <div style={styles.ratingValue}>{stats.ratingStats.employerRatings.total} {t('ratings')}</div>
                <div style={styles.ratingAverage}>{t('Avg')}: {stats.ratingStats.employerRatings.average} ⭐</div>
              </div>
            </div>
          </div>

          {/* Top Job Categories */}
          <div style={styles.detailCard}>
            <h3 style={styles.detailTitle}>📊 {t('Top Job Categories')}</h3>
            <div style={styles.categoryList}>
              {stats.jobsByCategory.length > 0 ? (
                stats.jobsByCategory.map((cat, index) => (
                  <div key={index} style={styles.categoryItem}>
                    <span style={styles.categoryName}>{cat.category}</span>
                    <span style={styles.categoryCount}>{cat.count} {t('jobs')}</span>
                  </div>
                ))
              ) : (
                <p style={{color: '#888', textAlign: 'center'}}>{t('No jobs yet')}</p>
              )}
            </div>
          </div>

          {/* Complaint Priority Breakdown */}
          <div style={styles.detailCard}>
            <h3 style={styles.detailTitle}>🎯 {t('Complaint Priority')}</h3>
            <div style={styles.priorityList}>
              <div style={styles.priorityItem}>
                <span style={styles.priorityLabel}>🔴 {t('High Priority')}</span>
                <span style={styles.priorityCount}>{stats.complaintStats.byPriority?.high || 0}</span>
              </div>
              <div style={styles.priorityItem}>
                <span style={styles.priorityLabel}>🟡 {t('Medium Priority')}</span>
                <span style={styles.priorityCount}>{stats.complaintStats.byPriority?.medium || 0}</span>
              </div>
              <div style={styles.priorityItem}>
                <span style={styles.priorityLabel}>🟢 {t('Low Priority')}</span>
                <span style={styles.priorityCount}>{stats.complaintStats.byPriority?.low || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h2>{t('Quick Actions')}</h2>
          <div style={styles.actionsGrid}>
            <button 
              onClick={() => navigate('/complaints')} 
              style={styles.actionCard}
            >
              <div style={styles.actionIcon}>�</div>
              <h3>{t('Manage Complaints')}</h3>
              <p>{t('Review and resolve user complaints')}</p>
              {stats.pendingComplaints > 0 && (
                <span style={styles.badge}>{stats.pendingComplaints}</span>
              )}
            </button>
            <button 
              onClick={() => navigate('/admin/users')} 
              style={styles.actionCard}
            >
              <div style={styles.actionIcon}>👤</div>
              <h3>{t('Manage Users')}</h3>
              <p>{t('View and manage user accounts')}</p>
            </button>
            <button 
              onClick={() => navigate('/admin/jobs')} 
              style={styles.actionCard}
            >
              <div style={styles.actionIcon}>💼</div>
              <h3>{t('Manage Jobs')}</h3>
              <p>{t('Monitor and moderate job postings')}</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4F46E5',
    color: 'white',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtitle: {
    margin: '5px 0 0 0',
    fontSize: '14px',
    opacity: 0.9
  },
  headerButtons: {
    display: 'flex',
    gap: '15px',
  },
  complaintsBtn: {
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  logoutBtn: {
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '15px',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  statIcon: {
    fontSize: '36px',
    marginTop: '5px'
  },
  statContent: {
    flex: 1
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
    color: '#2c3e50'
  },
  statLabel: {
    fontSize: '14px',
    color: '#7f8c8d',
    margin: '0 0 12px 0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  breakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '13px',
    color: '#555',
    marginBottom: '10px'
  },
  recentTag: {
    display: 'inline-block',
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    marginTop: '8px'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  detailTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '15px',
    color: '#2c3e50',
    borderBottom: '2px solid #f0f0f0',
    paddingBottom: '10px'
  },
  ratingStats: {
    display: 'flex',
    gap: '20px',
    justifyContent: 'space-around'
  },
  ratingItem: {
    textAlign: 'center',
    flex: 1
  },
  ratingLabel: {
    fontSize: '13px',
    color: '#888',
    marginBottom: '8px'
  },
  ratingValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: '4px'
  },
  ratingAverage: {
    fontSize: '14px',
    color: '#f39c12',
    fontWeight: '600'
  },
  categoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  categoryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    fontSize: '14px'
  },
  categoryName: {
    fontWeight: '500',
    color: '#2c3e50'
  },
  categoryCount: {
    color: '#7f8c8d',
    fontSize: '13px'
  },
  priorityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  priorityItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    fontSize: '14px'
  },
  priorityLabel: {
    fontWeight: '500'
  },
  priorityCount: {
    backgroundColor: '#fff',
    padding: '4px 12px',
    borderRadius: '12px',
    fontWeight: '600',
    color: '#2c3e50'
  },
  number: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#4F46E5',
    margin: '10px 0',
  },
  quickActions: {
    marginTop: '40px',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  actionCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative'
  },
  actionIcon: {
    fontSize: '48px',
    marginBottom: '15px',
  },
  badge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: '#e74c3c',
    color: '#fff',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600'
  }
};

export default AdminDashboard;
