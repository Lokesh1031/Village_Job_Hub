// backend_mysql/models/jobQuestionModel.js
const pool = require('../config/db');

// Create a new job question
exports.createQuestion = async (questionData) => {
  const { jobId, seekerId, question, isPublic } = questionData;
  
  const [result] = await pool.execute(
    `INSERT INTO job_questions (jobId, seekerId, question, isPublic, createdAt)
     VALUES (?, ?, ?, ?, NOW())`,
    [jobId, seekerId, question, isPublic !== false]
  );
  
  return result.insertId;
};

// Get question by ID
exports.getQuestionById = async (questionId) => {
  const [rows] = await pool.execute(
    `SELECT jq.*, 
            u.name as seekerName, u.email as seekerEmail,
            j.title as jobTitle, j.employerId
     FROM job_questions jq
     LEFT JOIN users u ON jq.seekerId = u.id
     LEFT JOIN jobs j ON jq.jobId = j.id
     WHERE jq.id = ?`,
    [questionId]
  );
  
  return rows[0] || null;
};

// Get all questions for a job
exports.getQuestionsByJob = async (jobId, includePrivate = false) => {
  let query = `SELECT jq.*, u.name as seekerName
               FROM job_questions jq
               LEFT JOIN users u ON jq.seekerId = u.id
               WHERE jq.jobId = ?`;
  
  if (!includePrivate) {
    query += ' AND jq.isPublic = TRUE';
  }
  
  query += ' ORDER BY jq.createdAt DESC';
  
  const [rows] = await pool.execute(query, [jobId]);
  return rows;
};

// Get questions by seeker
exports.getQuestionsBySeeker = async (seekerId) => {
  const [rows] = await pool.execute(
    `SELECT jq.*, j.title as jobTitle, j.employerId
     FROM job_questions jq
     LEFT JOIN jobs j ON jq.jobId = j.id
     WHERE jq.seekerId = ?
     ORDER BY jq.createdAt DESC`,
    [seekerId]
  );
  
  return rows;
};

// Answer a question
exports.answerQuestion = async (questionId, answer) => {
  await pool.execute(
    `UPDATE job_questions 
     SET answer = ?, answeredAt = NOW(), updatedAt = NOW()
     WHERE id = ?`,
    [answer, questionId]
  );
};

// Delete question
exports.deleteQuestion = async (questionId) => {
  const [result] = await pool.execute('DELETE FROM job_questions WHERE id = ?', [questionId]);
  return result.affectedRows;
};

// Get unanswered questions count for employer
exports.getUnansweredCount = async (employerId) => {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) as count
     FROM job_questions jq
     INNER JOIN jobs j ON jq.jobId = j.id
     WHERE j.employerId = ? AND jq.answer IS NULL`,
    [employerId]
  );
  
  return rows[0]?.count || 0;
};

module.exports = exports;
