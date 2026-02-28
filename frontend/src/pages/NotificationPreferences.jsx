// Notification Preferences Page - Job Seeker Settings
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import '../styles/NotificationPreferences.css';

const NotificationPreferences = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [preferences, setPreferences] = useState({
    notify_new_jobs: true,
    notify_application_status: true,
    notify_messages: true,
    preferred_categories: [],
    preferred_locations: [],
    preferred_job_types: [],
    salary_min: '',
    salary_max: '',
    email_notifications: true,
    push_notifications: true
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const categories = [
    'Agriculture', 'Construction', 'Manufacturing', 'Retail',
    'Healthcare', 'Education', 'Hospitality', 'Transportation',
    'IT/Technology', 'Sales', 'Housekeeping', 'Security', 'Other'
  ];

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Daily Wage', 'Temporary'];

  // Fetch preferences
  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.get(
        `${API_URL}/api/notification-preferences`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const data = response.data.data;
        setPreferences({
          notify_new_jobs: data.notify_new_jobs,
          notify_application_status: data.notify_application_status,
          notify_messages: data.notify_messages,
          preferred_categories: data.preferred_categories || [],
          preferred_locations: data.preferred_locations || [],
          preferred_job_types: data.preferred_job_types || [],
          salary_min: data.salary_min || '',
          salary_max: data.salary_max || '',
          email_notifications: data.email_notifications,
          push_notifications: data.push_notifications
        });
      }
    } catch (error) {
      console.error('Error fetching preferences:', error);
      setMessage({ type: 'error', text: 'Failed to load preferences' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');

      await axios.put(
        `${API_URL}/api/notification-preferences`,
        preferences,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Preferences saved successfully! You will now receive notifications for matching jobs.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    } catch (error) {
      console.error('Error saving preferences:', error);
      setMessage({ type: 'error', text: 'Failed to save preferences' });
    } finally {
      setSaving(false);
    }
  };

  const handleCategoryToggle = (category) => {
    setPreferences(prev => ({
      ...prev,
      preferred_categories: prev.preferred_categories.includes(category)
        ? prev.preferred_categories.filter(c => c !== category)
        : [...prev.preferred_categories, category]
    }));
  };

  const handleJobTypeToggle = (jobType) => {
    setPreferences(prev => ({
      ...prev,
      preferred_job_types: prev.preferred_job_types.includes(jobType)
        ? prev.preferred_job_types.filter(jt => jt !== jobType)
        : [...prev.preferred_job_types, jobType]
    }));
  };

  if (loading) {
    return (
      <div className="notification-preferences-container">
        <div className="loading">Loading preferences...</div>
      </div>
    );
  }

  return (
    <div className="notification-preferences-container">
      <div className="preferences-header">
        <h1>🔔 {t('Notification Preferences')}</h1>
        <p>{t('Customize what job notifications you want to receive')}</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.type === 'success' && '✅ '}
          {message.type === 'error' && '❌ '}
          {message.text}
        </div>
      )}

      <div className="preferences-content">
        {/* General Notification Settings */}
        <section className="preference-section">
          <h2>📢 {t('General Notifications')}</h2>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={preferences.notify_new_jobs}
              onChange={(e) => setPreferences({ ...preferences, notify_new_jobs: e.target.checked })}
            />
            <span>
              <strong>{t('New Job Postings')}</strong>
              <small>{t('Get notified when new jobs matching your preferences are posted')}</small>
            </span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={preferences.notify_application_status}
              onChange={(e) => setPreferences({ ...preferences, notify_application_status: e.target.checked })}
            />
            <span>
              <strong>{t('Application Updates')}</strong>
              <small>{t('Receive updates about your job applications')}</small>
            </span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={preferences.notify_messages}
              onChange={(e) => setPreferences({ ...preferences, notify_messages: e.target.checked })}
            />
            <span>
              <strong>{t('New Messages')}</strong>
              <small>{t('Get notified when employers message you')}</small>
            </span>
          </label>
        </section>

        {/* Job Categories */}
        <section className="preference-section">
          <h2>📋 {t('Preferred Job Categories')}</h2>
          <p className="section-description">
            {t('Select categories you\'re interested in. Leave empty to receive all job notifications.')}
          </p>
          
          <div className="category-grid">
            {categories.map(category => (
              <button
                key={category}
                className={`category-chip ${preferences.preferred_categories.includes(category) ? 'selected' : ''}`}
                onClick={() => handleCategoryToggle(category)}
              >
                {category}
                {preferences.preferred_categories.includes(category) && ' ✓'}
              </button>
            ))}
          </div>
        </section>

        {/* Job Types */}
        <section className="preference-section">
          <h2>💼 {t('Preferred Job Types')}</h2>
          <p className="section-description">
            {t('Choose the types of employment you\'re looking for')}
          </p>
          
          <div className="job-type-grid">
            {jobTypes.map(jobType => (
              <button
                key={jobType}
                className={`job-type-chip ${preferences.preferred_job_types.includes(jobType) ? 'selected' : ''}`}
                onClick={() => handleJobTypeToggle(jobType)}
              >
                {jobType}
                {preferences.preferred_job_types.includes(jobType) && ' ✓'}
              </button>
            ))}
          </div>
        </section>

        {/* Salary Range */}
        <section className="preference-section">
          <h2>💰 {t('Salary Range')}</h2>
          <p className="section-description">
            {t('Set your expected salary range (optional)')}
          </p>
          
          <div className="salary-inputs">
            <div className="input-group">
              <label>{t('Minimum Salary')}</label>
              <input
                type="number"
                placeholder="e.g., 15000"
                value={preferences.salary_min}
                onChange={(e) => setPreferences({ ...preferences, salary_min: e.target.value })}
              />
            </div>
            <span className="salary-separator">-</span>
            <div className="input-group">
              <label>{t('Maximum Salary')}</label>
              <input
                type="number"
                placeholder="e.g., 30000"
                value={preferences.salary_max}
                onChange={(e) => setPreferences({ ...preferences, salary_max: e.target.value })}
              />
            </div>
          </div>
        </section>

        {/* Notification Channels */}
        <section className="preference-section">
          <h2>📱 {t('Notification Channels')}</h2>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={preferences.email_notifications}
              onChange={(e) => setPreferences({ ...preferences, email_notifications: e.target.checked })}
            />
            <span>
              <strong>{t('Email Notifications')}</strong>
              <small>{t('Receive notifications via email')}</small>
            </span>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={preferences.push_notifications}
              onChange={(e) => setPreferences({ ...preferences, push_notifications: e.target.checked })}
            />
            <span>
              <strong>{t('Push Notifications')}</strong>
              <small>{t('Receive in-app notifications')}</small>
            </span>
          </label>
        </section>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button 
            className="save-button" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? '⏳ Saving...' : '💾 Save Preferences'}
          </button>
        </div>
      </div>

      {/* Information Box */}
      <div className="info-box">
        <h3>ℹ️ {t('How Notifications Work')}</h3>
        <ul>
          <li>{t('When an employer posts a new job that matches your preferences, you\'ll receive a notification instantly')}</li>
          <li>{t('You can customize which job categories and types you want to be notified about')}</li>
          <li>{t('Set your preferred salary range to only get notified about suitable positions')}</li>
          <li>{t('You\'ll also receive updates when employers respond to your applications')}</li>
        </ul>
      </div>
    </div>
  );
};

export default NotificationPreferences;
