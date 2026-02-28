import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/api';
import { useTranslation } from 'react-i18next';
import ChatWidget from '../components/ChatWidget';

const SeekerDashboard = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplications, setShowApplications] = useState(false);
  const [filters, setFilters] = useState({ state: '', city: '', village: '' });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [villages, setVillages] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedChatEmployer, setSelectedChatEmployer] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'seeker') {
      navigate('/login');
      return;
    }
    loadJobs();
    loadMyApplications();
    loadStates();
  }, [user, navigate]);

  const loadJobs = async () => {
    try {
      const response = await api.get('/jobs');
      setJobs(response.data.data || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const loadMyApplications = async () => {
    try {
      const response = await api.get('/applications/my');
      setMyApplications(response.data.data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const loadStates = async () => {
    try {
      const response = await api.get('/locations/states');
      setStates(response.data.data || []);
    } catch (error) {
      console.error('Error loading states:', error);
    }
  };

  const loadCities = async (stateId) => {
    try {
      const response = await api.get(`/locations/cities/${stateId}`);
      setCities(response.data.data || []);
    } catch (error) {
      console.error('Error loading cities:', error);
    }
  };

  const loadVillages = async (cityId) => {
    try {
      const response = await api.get(`/locations/villages/${cityId}`);
      setVillages(response.data.data || []);
    } catch (error) {
      console.error('Error loading villages:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);

    if (name === 'state') {
      loadCities(value);
    } else if (name === 'city') {
      loadVillages(value);
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      await api.post(`/applications`, { jobId });
      alert(t('Applied successfully!'));
      loadMyApplications();
    } catch (error) {
      console.error('Error applying job:', error);
      alert(t('Failed to apply') + ': ' + (error.response?.data?.message || error.message));
    }
  };

  const handleChatWithEmployer = (job) => {
    setSelectedChatEmployer(job);
    setChatOpen(true);
  };

  const filteredJobs = jobs.filter(job => {
    if (filters.state && job.locationState !== filters.state) return false;
    if (filters.city && job.locationCity !== filters.city) return false;
    if (filters.village && job.locationVillage !== filters.village) return false;
    return true;
  });

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>{t('Job Seeker Dashboard')}</h1>
        <div style={styles.headerRight}>
          <button onClick={() => navigate('/profile')} style={styles.profileBtn}>
            👤 {t('Profile')}
          </button>
          <button onClick={logout} style={styles.logoutBtn}>
            {t('Logout')}
          </button>
        </div>
      </header>

      <div style={styles.content}>
        {!showApplications && (
          <div>
            <div style={styles.filterSection}>
              <h3>{t('Filter Jobs')}</h3>
              <div style={styles.filterGrid}>
                <div>
                  <label>{t('State')}:</label>
                  <select
                    name="state"
                    value={filters.state}
                    onChange={handleFilterChange}
                    style={styles.select}
                  >
                    <option value="">{t('All States')}</option>
                    {states.map(state => (
                      <option key={state.id} value={state.id}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>
                {filters.state && (
                  <div>
                    <label>{t('City')}:</label>
                    <select
                      name="city"
                      value={filters.city}
                      onChange={handleFilterChange}
                      style={styles.select}
                    >
                      <option value="">{t('All Cities')}</option>
                      {cities.map(city => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {filters.city && (
                  <div>
                    <label>{t('Village')}:</label>
                    <select
                      name="village"
                      value={filters.village}
                      onChange={handleFilterChange}
                      style={styles.select}
                    >
                      <option value="">{t('All Villages')}</option>
                      {villages.map(village => (
                        <option key={village.id} value={village.id}>
                          {village.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <button 
                onClick={() => setShowApplications(true)} 
                style={styles.applicationsBtn}
              >
                📋 {t('My Applications')} ({myApplications.length})
              </button>
            </div>

            <div style={styles.jobsList}>
              <h2>{t('Available Jobs')} ({filteredJobs.length})</h2>
              {filteredJobs.length === 0 ? (
                <p>{t('No jobs found')}</p>
              ) : (
                filteredJobs.map(job => (
                  <div key={job.id} style={styles.jobCard}>
                    <h3>{job.title}</h3>
                    <p><strong>{t('Type')}:</strong> {job.jobType}</p>
                    <p><strong>{t('Salary')}:</strong> ₹{job.salary}</p>
                    <p><strong>{t('Location')}:</strong> {job.locationState}</p>
                    <p style={styles.description}>{job.description}</p>
                    <div style={styles.actionButtons}>
                      <button
                        onClick={() => handleApplyJob(job.id)}
                        style={styles.applyBtn}
                      >
                        ✅ {t('Apply')}
                      </button>
                      <button
                        onClick={() => handleChatWithEmployer(job)}
                        style={styles.chatBtn}
                      >
                        💬 {t('Chat')}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {showApplications && (
          <div>
            <button
              onClick={() => setShowApplications(false)}
              style={styles.backBtn}
            >
              ← {t('Back')}
            </button>
            <h2>{t('My Applications')}</h2>
            {myApplications.length === 0 ? (
              <p>{t('No applications yet')}</p>
            ) : (
              <div style={styles.applicationsList}>
                {myApplications.map(app => (
                  <div key={app.id} style={styles.appCard}>
                    <h3>{app.jobTitle}</h3>
                    <p><strong>{t('Status')}:</strong> <span style={styles.statusBadge}>{app.status}</span></p>
                    <p><strong>{t('Applied on')}:</strong> {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {chatOpen && selectedChatEmployer && (
        <ChatWidget
          recipientId={selectedChatEmployer.employer_id}
          recipientName={selectedChatEmployer.employer_name}
          jobId={selectedChatEmployer.id}
          onClose={() => {
            setChatOpen(false);
            setSelectedChatEmployer(null);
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
    backgroundColor: '#4F46E5',
    color: 'white',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: {
    display: 'flex',
    gap: '10px',
  },
  profileBtn: {
    backgroundColor: '#6366F1',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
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
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
  },
  filterSection: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '15px',
  },
  select: {
    padding: '10px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '14px',
    width: '100%',
  },
  applicationsBtn: {
    backgroundColor: '#6366F1',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  jobsList: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  jobCard: {
    borderBottom: '1px solid #e5e7eb',
    paddingBottom: '20px',
    marginBottom: '20px',
  },
  description: {
    color: '#6B7280',
    marginTop: '10px',
  },
  actionButtons: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px',
  },
  applyBtn: {
    backgroundColor: '#10B981',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  chatBtn: {
    backgroundColor: '#4F46E5',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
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
  applicationsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  appCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  statusBadge: {
    display: 'inline-block',
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
  },
};

export default SeekerDashboard;
