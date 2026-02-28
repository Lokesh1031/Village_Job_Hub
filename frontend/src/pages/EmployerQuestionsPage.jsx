import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import '../styles/EmployerQuestionsPage.css';

const EmployerQuestionsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answerText, setAnswerText] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'answered', 'unanswered'

  useEffect(() => {
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }
    loadQuestions();
  }, [user, navigate]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      // Get all my jobs first
      const jobsRes = await api.get('/jobs/my/posted');
      const myJobs = jobsRes.data.data || [];
      
      // Get questions for each job
      const allQuestions = [];
      for (const job of myJobs) {
        try {
          const questionsRes = await api.get(`/job-questions/job/${job.id}`);
          const jobQuestions = (questionsRes.data.data || []).map(q => ({
            ...q,
            jobTitle: job.title,
            jobId: job.id
          }));
          allQuestions.push(...jobQuestions);
        } catch (error) {
          console.error(`Error loading questions for job ${job.id}:`, error);
        }
      }
      
      // Sort by date (newest first)
      allQuestions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setQuestions(allQuestions);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerQuestion = async (questionId) => {
    const answer = answerText[questionId];
    if (!answer?.trim()) {
      alert('Please enter an answer');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/job-questions/${questionId}/answer`, { answer });
      alert('Answer submitted successfully!');
      setAnswerText({ ...answerText, [questionId]: '' });
      loadQuestions();
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert(error.response?.data?.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQuestions = questions.filter(q => {
    if (filter === 'answered') return q.answer;
    if (filter === 'unanswered') return !q.answer;
    return true;
  });

  const unansweredCount = questions.filter(q => !q.answer).length;

  if (loading) {
    return (
      <div className="questions-page-container">
        <div className="loading">⏳ Loading questions...</div>
      </div>
    );
  }

  return (
    <div className="questions-page-container">
      <div className="questions-header">
        <h1>❓ Job Questions Dashboard</h1>
        <button onClick={() => navigate('/employer-dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>Total Questions</h3>
            <div className="stat-value">{questions.length}</div>
          </div>
        </div>
        <div className="stat-card urgent">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Unanswered</h3>
            <div className="stat-value">{unansweredCount}</div>
            <div className="stat-label">Need your response</div>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Answered</h3>
            <div className="stat-value">{questions.length - unansweredCount}</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          📋 All ({questions.length})
        </button>
        <button
          className={filter === 'unanswered' ? 'active' : ''}
          onClick={() => setFilter('unanswered')}
        >
          ⚠️ Unanswered ({unansweredCount})
        </button>
        <button
          className={filter === 'answered' ? 'active' : ''}
          onClick={() => setFilter('answered')}
        >
          ✅ Answered ({questions.length - unansweredCount})
        </button>
      </div>

      {/* Questions List */}
      <div className="questions-content">
        {filteredQuestions.length === 0 ? (
          <div className="no-questions">
            <div className="no-questions-icon">💭</div>
            <h3>No questions {filter !== 'all' ? `(${filter})` : ''}</h3>
            <p>Job seekers can ask questions about your job postings</p>
          </div>
        ) : (
          <div className="questions-list">
            {filteredQuestions.map((question) => (
              <div key={question.id} className={`question-card ${!question.answer ? 'unanswered' : ''}`}>
                <div className="question-header">
                  <div className="job-badge">💼 {question.jobTitle}</div>
                  <div className="question-date">
                    {new Date(question.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="seeker-info">
                  <span className="seeker-icon">👤</span>
                  <span className="seeker-name">{question.seekerName}</span>
                  <span className="question-time">
                    {new Date(question.createdAt).toLocaleTimeString()}
                  </span>
                </div>

                <div className="question-text">
                  <strong>Q:</strong> {question.question}
                </div>

                {question.answer ? (
                  <div className="answer-section answered">
                    <div className="answer-text">
                      <strong>A:</strong> {question.answer}
                    </div>
                    <div className="answered-info">
                      ✅ Answered on {new Date(question.answeredAt).toLocaleDateString()}
                    </div>
                  </div>
                ) : (
                  <div className="answer-section">
                    <label className="answer-label">
                      💬 Your Answer:
                    </label>
                    <textarea
                      className="answer-textarea"
                      value={answerText[question.id] || ''}
                      onChange={(e) => setAnswerText({ ...answerText, [question.id]: e.target.value })}
                      placeholder="Type your answer here..."
                      rows={4}
                    />
                    <button
                      className="submit-answer-btn"
                      onClick={() => handleAnswerQuestion(question.id)}
                      disabled={submitting || !answerText[question.id]?.trim()}
                    >
                      {submitting ? '⏳ Submitting...' : '📤 Submit Answer'}
                    </button>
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

export default EmployerQuestionsPage;
