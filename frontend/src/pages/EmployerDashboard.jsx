import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/api';
import { useTranslation } from 'react-i18next';
import ChatWidget from '../components/ChatWidget';
import { indianStates, citiesByState, villagesByCity } from '../data/locations';

const EmployerDashboard = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [myJobs, setMyJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobForm, setShowJobForm] = useState(false);
  const [showApplicants, setShowApplicants] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    jobType: 'full-time',
    salary: '',
    location: '',
    city: '',
    village: '',
    requirements: '',
    womensOnly: false,
    selectedStateId: '',
    selectedCityId: ''
  });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [villages, setVillages] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedChatApplicant, setSelectedChatApplicant] = useState(null);
  const [jobFilter, setJobFilter] = useState('all'); // 'all', 'active', 'completed'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }
    console.log('🔵 Component mounted - loading jobs and states');
    loadMyJobs();
    loadStates();
  }, [user, navigate]);

  // Force reload jobs when returning to job list view
  useEffect(() => {
    if (!showJobForm && !showApplicants) {
      console.log('🔵 Returned to job list - reloading jobs');
      loadMyJobs();
    }
  }, [showJobForm, showApplicants]);

  const loadMyJobs = async () => {
    try {
      setLoading(true);
      console.log('📞 Calling API: /jobs/my/posted');
      console.log('👤 Current user:', user);
      const response = await api.get('/jobs/my/posted');
      console.log('✅ Jobs response:', response.data);
      const jobs = response.data.data || [];
      console.log('📊 Loaded jobs count:', jobs.length);
      console.log('📋 Jobs details:', jobs);
      setMyJobs(jobs);
      
      if (jobs.length === 0) {
        console.log('⚠️ No jobs found for employer');
      }
    } catch (error) {
      console.error('❌ Error loading jobs:', error);
      console.error('❌ Error details:', error.response?.data);
      alert('Error loading jobs. Please check console and try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  const loadStates = () => {
    setStates(indianStates);
  };

  const loadCities = (stateId) => {
    const stateCities = citiesByState[stateId] || [];
    setCities(stateCities);
    setVillages([]);
  };

  const loadVillages = (cityId) => {
    const cityVillages = villagesByCity[cityId] || [];
    setVillages(cityVillages);
  };

  const handleStateChange = (e) => {
    const stateId = e.target.value;
    const stateName = indianStates.find(s => s.id == stateId)?.name || '';
    setFormData({ ...formData, location: stateName, city: '', village: '', selectedStateId: stateId, selectedCityId: '' });
    loadCities(stateId);
  };

  const handleCityChange = (e) => {
    const cityId = e.target.value;
    const cityName = cities.find(c => c.id == cityId)?.name || '';
    setFormData({ ...formData, city: cityName, village: '', selectedCityId: cityId });
    loadVillages(cityId);
  };

  const handleVillageChange = (e) => {
    const villageId = e.target.value;
    const villageName = villages.find(v => v.id == villageId)?.name || '';
    setFormData({ ...formData, village: villageName });
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmitJob = async (e) => {
    e.preventDefault();
    try {
      const jobPayload = {
        title: formData.title,
        description: formData.description,
        jobType: formData.jobType,
        salary_min: parseInt(formData.salary) || 0,
        salary_max: parseInt(formData.salary) || 0,
        location_state: formData.location,
        location_city: formData.city,
        village: formData.village,
        category: 'General',
        required_skills: formData.requirements,
        women_only: formData.womensOnly ? 1 : 0
      };
      
      await api.post('/jobs', jobPayload);
      alert('Job posted successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        jobType: 'full-time',
        salary: '',
        location: '',
        city: '',
        village: '',
        requirements: '',
        womensOnly: false,
        selectedStateId: '',
        selectedCityId: ''
      });
      setCities([]);
      setVillages([]);
      
      // Close form and reload jobs
      setShowJobForm(false);
      setShowApplicants(false);
      
      // Reload jobs with a small delay to ensure backend has processed
      setTimeout(() => {
        loadMyJobs();
      }, 500);
    } catch (error) {
      console.error('Error posting job:', error);
      alert('Failed to post job: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleViewApplicants = async (jobId) => {
    try {
      console.log('📋 Loading applicants for job:', jobId);
      setSelectedJobId(jobId);
      const response = await api.get(`/applications/job/${jobId}/applications`);
      console.log('✅ Applicants response:', response.data);
      setApplicants(response.data.data || []);
      setShowApplicants(true);
    } catch (error) {
      console.error('❌ Error loading applicants:', error);
      console.error('❌ Error details:', error.response?.data);
      alert('Failed to load applicants: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }
    try {
      console.log('🗑️ Deleting job:', jobId);
      const response = await api.delete(`/jobs/${jobId}`);
      console.log('✅ Delete response:', response.data);
      alert('Job deleted successfully!');
      loadMyJobs();
    } catch (error) {
      console.error('❌ Error deleting job:', error);
      console.error('❌ Error details:', error.response?.data);
      alert('Failed to delete job: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleCloseJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to close this job? It will no longer accept applications.')) {
      return;
    }
    try {
      console.log('🚫 Closing job:', jobId);
      const response = await api.patch(`/jobs/${jobId}/close`);
      console.log('✅ Close response:', response.data);
      alert('Job closed successfully!');
      loadMyJobs();
    } catch (error) {
      console.error('❌ Error closing job:', error);
      console.error('❌ Error details:', error.response?.data);
      alert('Failed to close job: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status: newStatus });
      alert(`Status updated to ${newStatus}`);
      handleViewApplicants(selectedJobId);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleChatWithApplicant = (applicant) => {
    setSelectedChatApplicant(applicant);
    setChatOpen(true);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>{t('Employer Dashboard')}</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/complaints')} 
            style={{
              ...styles.logoutBtn,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            title="View Complaints"
          >
            📢 {t('Complaints')}
          </button>
          <button onClick={logout} style={styles.logoutBtn}>
            {t('Logout')}
          </button>
        </div>
      </header>

      <div style={styles.content}>
        {!showJobForm && !showApplicants && (
          <div>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
              <button 
                onClick={() => setShowJobForm(true)} 
                style={styles.primaryBtn}
              >
                + {t('Post New Job')}
              </button>
              <button 
                onClick={() => {
                  console.log('🔄 Force reloading jobs...');
                  loadMyJobs();
                }} 
                style={styles.refreshBtn}
              >
                🔄 {t('Refresh Jobs')}
              </button>
              <button 
                onClick={() => navigate('/employer-ratings')} 
                style={styles.ratingsBtn}
              >
                ⭐ {t('View My Ratings')}
              </button>
              <button 
                onClick={() => navigate('/employer-questions')} 
                style={styles.questionsBtn}
              >
                ❓ {t('Answer Questions')}
              </button>
            </div>

            {/* Filter Buttons */}
            <div style={styles.filterContainer}>
              <button
                onClick={() => setJobFilter('all')}
                style={jobFilter === 'all' ? styles.filterBtnActive : styles.filterBtn}
              >
                📋 {t('All Jobs')}
              </button>
              <button
                onClick={() => setJobFilter('active')}
                style={jobFilter === 'active' ? styles.filterBtnActive : styles.filterBtn}
              >
                ✅ {t('Active Jobs')}
              </button>
              <button
                onClick={() => setJobFilter('completed')}
                style={jobFilter === 'completed' ? styles.filterBtnActive : styles.filterBtn}
              >
                ✔️ {t('Closed Jobs')}
              </button>
            </div>

            <h2>{t('My Posted Jobs')} ({myJobs.filter(job => {
              if (jobFilter === 'active') return job.isActive === 1;
              if (jobFilter === 'completed') return job.isActive === 0;
              return true;
            }).length})</h2>
            
            <div style={styles.jobsList}>
              {loading ? (
                <p style={{ textAlign: 'center', fontSize: '18px', color: '#667eea' }}>
                  ⏳ Loading jobs...
                </p>
              ) : myJobs.filter(job => {
                if (jobFilter === 'active') return job.isActive === 1;
                if (jobFilter === 'completed') return job.isActive === 0;
                return true;
              }).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <p style={{ fontSize: '18px', color: '#6B7280' }}>{t('No jobs found')}</p>
                  <p style={{ fontSize: '14px', color: '#9CA3AF', marginTop: '10px' }}>
                    Click "🔄 Refresh Jobs" to reload or "Post New Job" to create one
                  </p>
                </div>
              ) : (
                myJobs.filter(job => {
                  if (jobFilter === 'active') return job.isActive === 1;
                  if (jobFilter === 'completed') return job.isActive === 0;
                  return true;
                }).map(job => (
                  <div key={job.id} style={styles.jobCard}>
                    <div style={styles.jobHeader}>
                      <h3>{job.title}</h3>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: job.isActive ? '#4CAF50' : '#757575'
                      }}>
                        {job.isActive ? '✅ Active' : '✔️ Closed'}
                      </span>
                    </div>
                    <p><strong>{t('Type')}:</strong> {job.jobType}</p>
                    <p><strong>{t('Location')}:</strong> {job.state}, {job.city}{job.village ? `, ${job.village}` : ''}</p>
                    <p><strong>{t('Salary')}:</strong> ₹{job.salary_min} - ₹{job.salary_max}</p>
                    <p><strong>{t('Posted')}:</strong> {new Date(job.created_at).toLocaleDateString()}</p>
                    
                    <div style={styles.jobActions}>
                      <button
                        onClick={() => handleViewApplicants(job.id)}
                        style={styles.secondaryBtn}
                      >
                        👥 {t('View Applicants')}
                      </button>
                      {job.isActive === 1 && (
                        <button
                          onClick={() => handleCloseJob(job.id)}
                          style={styles.warningBtn}
                        >
                          🚫 {t('Close Job')}
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        style={styles.dangerBtn}
                      >
                        🗑️ {t('Delete')}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {showJobForm && (
          <div style={styles.formContainer}>
            <div style={styles.formHeader}>
              <h2 style={styles.formTitle}>✨ {t('Post New Job')}</h2>
              <p style={styles.formSubtitle}>Fill in the details below to post your job</p>
            </div>
            <form onSubmit={handleSubmitJob} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>💼</span>
                  {t('Job Title')}:
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="e.g., Construction Worker, Farm Worker"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>📝</span>
                  {t('Description')}:
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Describe the job role, responsibilities, and work environment..."
                  required
                  style={styles.textarea}
                  rows="4"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>⏰</span>
                  {t('Job Type')}:
                </label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleFormChange}
                  style={styles.select}
                >
                  <option value="Full-time">{t('Full-time')}</option>
                  <option value="Part-time">{t('Part-time')}</option>
                  <option value="Contract">{t('Contract')}</option>
                  <option value="Daily Wage">{t('Daily Wage')}</option>
                  <option value="Internship">{t('Internship')}</option>
                  <option value="Freelance">{t('Freelance')}</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>💰</span>
                  {t('Salary')}:
                </label>
                <input
                  type="number"
                  name="salary"
                  value={formData.salary}
                  onChange={handleFormChange}
                  placeholder="Enter amount in ₹"
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>📍</span>
                  {t('State')}:
                </label>
                <select
                  name="location"
                  value={formData.selectedStateId || ''}
                  onChange={handleStateChange}
                  style={styles.select}
                  required
                >
                  <option value="">{t('Select State')}</option>
                  {states.map(state => (
                    <option key={state.id} value={state.id}>{state.name}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>🏙️</span>
                  {t('City')}:
                </label>
                <select
                  name="city"
                  value={formData.selectedCityId || ''}
                  onChange={handleCityChange}
                  style={styles.select}
                  required
                  disabled={!formData.selectedStateId}
                >
                  <option value="">{t('Select City')}</option>
                  {cities.map(city => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>🏘️</span>
                  {t('Village')}:
                </label>
                <select
                  name="village"
                  value={formData.village || ''}
                  onChange={handleVillageChange}
                  style={styles.select}
                  disabled={!formData.selectedCityId}
                >
                  <option value="">{t('Select Village (Optional)')}</option>
                  {villages.map(village => (
                    <option key={village.id} value={village.name}>{village.name}</option>
                  ))}
                </select>
              </div>

              <div style={{...styles.formGroup, gridColumn: '1 / -1'}}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>📋</span>
                  {t('Requirements')}:
                </label>
                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleFormChange}
                  placeholder="List the required skills, experience, or qualifications..."
                  style={styles.textarea}
                  rows="3"
                />
              </div>

              <div style={{...styles.formGroup, gridColumn: '1 / -1'}}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    name="womensOnly"
                    checked={formData.womensOnly}
                    onChange={handleFormChange}
                    style={styles.checkbox}
                  />
                  <span style={styles.checkboxText}>
                    👩 {t('Women Only Position')}
                  </span>
                </label>
              </div>

              <div style={{...styles.formButtons, gridColumn: '1 / -1'}}>
                <button type="submit" style={styles.submitBtn}>
                  <span style={{marginRight: '8px'}}>✨</span>
                  {t('Post Job')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowJobForm(false)}
                  style={styles.cancelBtn}
                >
                  {t('Cancel')}
                </button>
              </div>
            </form>
          </div>
        )}

        {showApplicants && (
          <div style={styles.applicantsContainer}>
            <h2>{t('Applicants')}</h2>
            <button
              onClick={() => setShowApplicants(false)}
              style={styles.backBtn}
            >
              ← {t('Back')}
            </button>

            {applicants.length === 0 ? (
              <p>{t('No applicants yet')}</p>
            ) : (
              <div style={styles.applicantsList}>
                {applicants.map(applicant => (
                  <div key={applicant.id} style={styles.applicantCard}>
                    <h3>{applicant.seeker_name}</h3>
                    <p><strong>{t('Phone')}:</strong> {applicant.seeker_phone}</p>
                    <p><strong>{t('Status')}:</strong> {applicant.status}</p>
                    <div style={styles.actionButtons}>
                      <button
                        onClick={() => handleChatWithApplicant(applicant)}
                        style={styles.chatBtn}
                      >
                        💬 {t('Chat')}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(applicant.id, 'shortlisted')}
                        style={styles.actionBtn}
                      >
                        ⭐ {t('Shortlist')}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(applicant.id, 'accepted')}
                        style={styles.acceptBtn}
                      >
                        ✅ {t('Accept')}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(applicant.id, 'rejected')}
                        style={styles.rejectBtn}
                      >
                        ❌ {t('Reject')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {chatOpen && selectedChatApplicant && (
        <ChatWidget
          recipientId={selectedChatApplicant.seeker_id}
          recipientName={selectedChatApplicant.seeker_name}
          jobId={selectedJobId}
          onClose={() => {
            setChatOpen(false);
            setSelectedChatApplicant(null);
          }}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '25px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '30px 20px',
  },
  primaryBtn: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '25px',
    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
    transition: 'all 0.3s ease',
  },
  secondaryBtn: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '15px',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
    transition: 'all 0.3s ease',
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
  jobsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '25px',
    marginTop: '30px',
  },
  jobCard: {
    background: 'white',
    border: '2px solid #e5e7eb',
    borderRadius: '15px',
    padding: '25px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)',
      borderColor: '#667eea',
    },
  },
  formContainer: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)',
    marginBottom: '30px',
  },
  formHeader: {
    marginBottom: '30px',
    textAlign: 'center',
  },
  formTitle: {
    color: 'white',
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '10px',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  formSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '16px',
  },
  form: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '25px',
    background: 'white',
    padding: '35px',
    borderRadius: '15px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    color: '#374151',
    fontSize: '15px',
    fontWeight: '600',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  labelIcon: {
    fontSize: '18px',
  },
  input: {
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    '&:focus': {
      outline: 'none',
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
    },
  },
  select: {
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  textarea: {
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    fontFamily: 'inherit',
    resize: 'vertical',
    transition: 'all 0.3s ease',
    '&:focus': {
      outline: 'none',
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
    },
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '15px',
    background: '#f9fafb',
    borderRadius: '10px',
    cursor: 'pointer',
    border: '2px solid #e5e7eb',
    transition: 'all 0.3s ease',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
  },
  checkboxText: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#374151',
  },
  formButtons: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    marginTop: '10px',
  },
  submitBtn: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '15px 40px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 28px rgba(102, 126, 234, 0.5)',
    },
  },
  cancelBtn: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '2px solid #e5e7eb',
    padding: '15px 40px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: '#e5e7eb',
    },
  },
  applicantsContainer: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  applicantsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  applicantCard: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '15px',
  },
  actionButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '10px',
  },
  chatBtn: {
    backgroundColor: '#4F46E5',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  actionBtn: {
    backgroundColor: '#F59E0B',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  acceptBtn: {
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  rejectBtn: {
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  backBtn: {
    backgroundColor: '#6B7280',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  filterContainer: {
    display: 'flex',
    gap: '15px',
    marginTop: '20px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '12px 24px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    backgroundColor: 'white',
    color: '#374151',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  filterBtnActive: {
    padding: '12px 24px',
    border: '2px solid #667eea',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
  },
  badge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'white',
  },
  jobActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '15px',
    flexWrap: 'wrap',
  },
  warningBtn: {
    backgroundColor: '#F59E0B',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  dangerBtn: {
    backgroundColor: '#EF4444',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  refreshBtn: {
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  ratingsBtn: {
    backgroundColor: '#F59E0B',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    boxShadow: '0 6px 20px rgba(245, 158, 11, 0.4)',
    transition: 'all 0.3s ease',
  },
  questionsBtn: {
    backgroundColor: '#8B5CF6',
    color: 'white',
    border: 'none',
    padding: '15px 30px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    boxShadow: '0 6px 20px rgba(139, 92, 246, 0.4)',
    transition: 'all 0.3s ease',
  },
};

export default EmployerDashboard;
