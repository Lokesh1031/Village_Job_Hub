// backend_mysql/models/applicationModel.js
const pool = require('../config/db');

// Create a new application
exports.createApplication = async (appData) => {
  const { job_id, seeker_id, status } = appData;
  try {
    const [result] = await pool.execute(
      `INSERT INTO applications (jobId, seekerId, status, applied_at, updated_at) 
       VALUES (?, ?, ?, NOW(), NOW())`,
      [job_id, seeker_id, status || 'pending']
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

// Get application by ID
exports.getApplicationById = async (appId) => {
  try {
    const [rows] = await pool.execute(
      `SELECT 
        applications.id,
        applications.jobId as job_id,
        applications.seekerId as seeker_id,
        applications.status,
        applications.applied_at as applied_date,
        jobs.title as job_title,
        seeker.name as seeker_name,
        seeker.email as seeker_email,
        employer.name as employer_name
      FROM applications
      JOIN jobs ON applications.jobId = jobs.id
      JOIN users as seeker ON applications.seekerId = seeker.id
      JOIN users as employer ON jobs.employerId = employer.id
      WHERE applications.id = ?`,
      [appId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

// Get applications for a job
exports.getApplicationsByJob = async (jobId) => {
  try {
    console.log('📋 Getting applications for job ID:', jobId);
    const [rows] = await pool.execute(
      `SELECT 
        applications.id,
        applications.jobId as job_id,
        applications.seekerId as seeker_id,
        applications.status,
        applications.applied_at as applied_date,
        users.name as seeker_name,
        users.email as seeker_email,
        users.phone as seeker_phone
      FROM applications
      JOIN users ON applications.seekerId = users.id
      WHERE applications.jobId = ?
      ORDER BY applications.applied_at DESC`,
      [jobId]
    );
    console.log('✅ Found', rows.length, 'applications for job', jobId);
    return rows;
  } catch (error) {
    console.error('❌ Error in getApplicationsByJob:', error);
    throw error;
  }
};

// Get applications by seeker
exports.getApplicationsBySeeker = async (seekerId) => {
  try {
    console.log('📋 Getting applications for seeker ID:', seekerId);
    const [rows] = await pool.execute(
      `SELECT 
        applications.id,
        applications.jobId as job_id,
        applications.status,
        applications.applied_at as applied_date,
        jobs.title as job_title,
        jobs.state as location_state,
        jobs.city as location_city,
        jobs.salary_min,
        jobs.salary_max,
        users.name as employer_name
      FROM applications
      JOIN jobs ON applications.jobId = jobs.id
      JOIN users ON jobs.employerId = users.id
      WHERE applications.seekerId = ?
      ORDER BY applications.applied_at DESC`,
      [seekerId]
    );
    console.log('✅ Found', rows.length, 'applications for seeker', seekerId);
    return rows;
  } catch (error) {
    console.error('❌ Error in getApplicationsBySeeker:', error);
    throw error;
  }
};

// Update application status
exports.updateApplicationStatus = async (appId, status) => {
  try {
    await pool.execute(
      `UPDATE applications SET status = ?, updated_at = NOW() WHERE id = ?`,
      [status, appId]
    );
    return await exports.getApplicationById(appId);
  } catch (error) {
    throw error;
  }
};

// Check if seeker already applied for job
exports.hasApplied = async (jobId, seekerId) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id FROM applications WHERE jobId = ? AND seekerId = ?`,
      [jobId, seekerId]
    );
    return rows.length > 0;
  } catch (error) {
    throw error;
  }
};

// Get application count by status
exports.countByStatus = async (jobId, status) => {
  try {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) as count FROM applications WHERE jobId = ? AND status = ?`,
      [jobId, status]
    );
    return rows[0].count;
  } catch (error) {
    throw error;
  }
};

// Delete application
exports.deleteApplication = async (appId) => {
  try {
    const [result] = await pool.execute(
      `DELETE FROM applications WHERE id = ?`,
      [appId]
    );
    return result.affectedRows;
  } catch (error) {
    throw error;
  }
};

// Get total applications count
exports.countTotalApplications = async () => {
  try {
    const [rows] = await pool.execute(`SELECT COUNT(*) as count FROM applications`);
    return rows[0].count;
  } catch (error) {
    throw error;
  }
};

module.exports = exports;
