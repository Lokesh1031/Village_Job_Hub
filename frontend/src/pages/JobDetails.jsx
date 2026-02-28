import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import api from '../api/api';
import ComplaintModal from '../components/ComplaintModal';
import JobQuestionsSection from '../components/JobQuestionsSection';
import RatingModal from '../components/RatingModal';
import JobRatings from '../components/JobRatings';
import EmployerRatingModal from '../components/EmployerRatingModal';
import EmployerRatingsDisplay from '../components/EmployerRatingsDisplay';

const JobDetails = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showEmployerRatingModal, setShowEmployerRatingModal] = useState(false);
  const [refreshRatings, setRefreshRatings] = useState(0);

  useEffect(() => {
    loadJobDetails();
  }, [id]);

  const loadJobDetails = async () => {
    try {
      const response = await api.get(`/jobs/${id}`);
      setJob(response.data.data);
      
      // Check if user has already applied
      if (user && user.role === 'seeker') {
        try {
          const appsResponse = await api.get('/applications/my');
          // Backend returns job_id (with underscore), not jobId
          const application = appsResponse.data.data?.find(app => app.job_id == id);
          if (application) {
            setApplied(true);
            setApplicationStatus(application.status);
            console.log('✅ Application found:', application);
            console.log('✅ Application status:', application.status);
          } else {
            setApplied(false);
            setApplicationStatus(null);
            console.log('❌ No application found for job ID:', id);
          }
        } catch (error) {
          console.error('Error fetching applications:', error);
          setApplied(false);
          setApplicationStatus(null);
        }
      }
    } catch (error) {
      console.error('Error loading job:', error);
      alert('Error loading job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const response = await api.post('/applications', { jobId: parseInt(id) });
      alert(t('Application submitted successfully!'));
      setApplied(true);
      setApplicationStatus('pending'); // Set initial status
      loadJobDetails(); // Reload to get the correct application status
    } catch (error) {
      console.error('Error applying:', error);
      alert(error.response?.data?.message || t('Failed to apply. Please try again.'));
    }
  };

  if (loading) return <div style={styles.container}>{t('Loading...')}</div>;
  if (!job) return <div style={styles.container}>{t('Job not found')}</div>;

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(-1)} style={styles.backBtn}>
        ← {t('Back to Jobs')}
      </button>

      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>{job.title}</h1>
          {job.womenOnly && (
            <span style={styles.womenBadge}>👩 {t('Women Only')}</span>
          )}
        </div>
        
        <div style={styles.details}>
          <div style={styles.detailRow}>
            <strong>{t('Company')}:</strong>
            <span>{job.employerName || 'Not specified'}</span>
          </div>

          <div style={styles.detailRow}>
            <strong>{t('Category')}:</strong>
            <span>{job.category || 'General'}</span>
          </div>
          
          <div style={styles.detailRow}>
            <strong>{t('Job Type')}:</strong>
            <span>{job.jobType || 'Full Time'}</span>
          </div>
          
          <div style={styles.detailRow}>
            <strong>{t('Salary Range')}:</strong>
            <span>
              {job.salary_min && job.salary_max 
                ? `₹${job.salary_min.toLocaleString()} - ₹${job.salary_max.toLocaleString()}` 
                : 'Negotiable'}
            </span>
          </div>

          <div style={styles.detailRow}>
            <strong>{t('Location')}:</strong>
            <span>
              {[job.village, job.city, job.state].filter(Boolean).join(', ') || 'Not specified'}
            </span>
          </div>

          <div style={styles.detailRow}>
            <strong>{t('Posted Date')}:</strong>
            <span>{new Date(job.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div style={styles.section}>
          <h2>{t('Job Description')}</h2>
          <p style={styles.description}>{job.description || 'No description provided'}</p>
        </div>

        {job.requirements && (
          <div style={styles.section}>
            <h2>{t('Requirements')}</h2>
            <p style={styles.description}>{job.requirements}</p>
          </div>
        )}

        {job.womenOnly && (
          <div style={styles.womenOnly}>
            👩 {t('This position is specifically reserved for women candidates')}
          </div>
        )}

        <div style={styles.actions}>
          {user?.role === 'seeker' ? (
            applied ? (
              <div style={styles.appliedMsg}>
                ✅ {t('You have already applied for this job')}
              </div>
            ) : (
              <button onClick={handleApply} style={styles.applyBtn}>
                📝 {t('Apply Now')}
              </button>
            )
          ) : (
            <div style={styles.loginMsg}>
              {t('Please')}{' '}
              <span onClick={() => navigate('/login')} style={styles.loginLink}>
                {t('login')}
              </span>{' '}
              {t('as a job seeker to apply')}
            </div>
          )}
        </div>

        {/* Application Status Badge */}
        {user?.role === 'seeker' && applied && (
          <div style={styles.statusBadge}>
            <span style={{
              ...styles.statusText,
              backgroundColor: 
                applicationStatus === 'accepted' ? '#10B981' :
                applicationStatus === 'rejected' ? '#EF4444' :
                applicationStatus === 'shortlisted' ? '#F59E0B' :
                '#6B7280'
            }}>
              {applicationStatus === 'accepted' && '✅ Application Accepted'}
              {applicationStatus === 'rejected' && '❌ Application Rejected'}
              {applicationStatus === 'shortlisted' && '⭐ Application Shortlisted'}
              {applicationStatus === 'pending' && '⏳ Application Pending'}
            </span>
          </div>
        )}

        {/* Additional Actions */}
        {user && (
          <div style={styles.additionalActions}>
            {user.role === 'seeker' && applied && applicationStatus === 'accepted' && (
              <>
                <button onClick={() => setShowRatingModal(true)} style={styles.rateBtn}>
                  ⭐ {t('Rate This Job')}
                </button>
                <button onClick={() => setShowEmployerRatingModal(true)} style={styles.rateEmployerBtn}>
                  👤⭐ {t('Rate the Employer')}
                </button>
              </>
            )}
            <button onClick={() => setShowComplaintModal(true)} style={styles.reportBtn}>
              🚨 {t('Report Job')}
            </button>
            {user.role === 'seeker' && job.contact_email && (
              <button 
                onClick={() => window.location.href = `mailto:${job.contact_email}`}
                style={styles.contactBtn}
              >
                💬 {t('Contact Employer')}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Ratings Section */}
      <div style={styles.card}>
        <JobRatings jobId={job.id} key={refreshRatings} />
      </div>

      {/* Employer Ratings Section */}
      <div style={styles.card}>
        <EmployerRatingsDisplay 
          employerId={job.employerId} 
          employerName={job.employerName}
          key={refreshRatings}
        />
      </div>

      {/* Job Questions Section */}
      {user && (
        <div style={styles.card}>
          <JobQuestionsSection 
            jobId={job.id} 
            isEmployer={user.role === 'employer' && job.employerId === user.id}
          />
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <RatingModal
          jobId={job.id}
          employerId={job.employerId}
          jobTitle={job.title}
          onClose={() => setShowRatingModal(false)}
          onSuccess={() => setRefreshRatings(prev => prev + 1)}
        />
      )}

      {/* Employer Rating Modal */}
      {showEmployerRatingModal && (
        <EmployerRatingModal
          jobId={job.id}
          employerId={job.employerId}
          employerName={job.employerName}
          onClose={() => setShowEmployerRatingModal(false)}
          onSuccess={() => setRefreshRatings(prev => prev + 1)}
        />
      )}

      {/* Complaint Modal */}
      <ComplaintModal
        isOpen={showComplaintModal}
        onClose={() => setShowComplaintModal(false)}
        jobId={job.id}
        jobTitle={job.title}
      />
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
  },
  backBtn: {
    backgroundColor: '#6B7280',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.3s',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '900px',
    margin: '0 auto',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '30px',
    flexWrap: 'wrap',
    gap: '15px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1F2937',
    margin: 0,
  },
  womenBadge: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  details: {
    backgroundColor: '#F9FAFB',
    padding: '25px',
    borderRadius: '10px',
    marginBottom: '30px',
    border: '1px solid #E5E7EB',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '15px',
    fontSize: '16px',
    padding: '8px 0',
  },
  section: {
    marginBottom: '30px',
  },
  description: {
    fontSize: '16px',
    lineHeight: '1.8',
    color: '#4B5563',
    whiteSpace: 'pre-wrap',
  },
  womenOnly: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '15px 20px',
    borderRadius: '8px',
    marginBottom: '25px',
    fontSize: '15px',
    fontWeight: '500',
  },
  actions: {
    display: 'flex',
    gap: '15px',
    marginTop: '30px',
  },
  applyBtn: {
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    padding: '16px 48px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
    boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)',
  },
  appliedMsg: {
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    padding: '16px 24px',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  loginMsg: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '16px 24px',
    borderRadius: '8px',
    fontSize: '16px',
  },
  loginLink: {
    color: '#4F46E5',
    fontWeight: 'bold',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  additionalActions: {
    display: 'flex',
    gap: '15px',
    marginTop: '20px',
    marginBottom: '30px',
    flexWrap: 'wrap',
    padding: '20px',
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    border: '2px dashed #E5E7EB',
  },
  reportBtn: {
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    padding: '14px 28px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '700',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
  },
  contactBtn: {
    backgroundColor: '#3B82F6',
    color: 'white',
    border: 'none',
    padding: '14px 28px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '700',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
  },
  rateBtn: {
    backgroundColor: '#FBBF24',
    color: '#1F2937',
    border: 'none',
    padding: '14px 28px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '700',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(251, 191, 36, 0.3)',
  },
  rateEmployerBtn: {
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    padding: '14px 28px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '700',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
  },
  statusBadge: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '20px',
    marginBottom: '10px',
  },
  statusText: {
    padding: '12px 24px',
    borderRadius: '25px',
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
    display: 'inline-block',
  },
};

export default JobDetails;
