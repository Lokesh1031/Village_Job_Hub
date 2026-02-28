// backend_mysql/models/jobModel.js
const pool = require('../config/db');

// Create a new job
exports.createJob = async (jobData) => {
  const { 
    employer_id, 
    title, 
    description,
    jobType,
    salary_min, 
    salary_max, 
    location_state, 
    location_city,
    village,
    category, 
    required_skills,
    women_only,
    posted_date, 
    deadline 
  } = jobData;
  try {
    const [result] = await pool.execute(
      `INSERT INTO jobs (employerId, title, description, jobType, salary_min, salary_max, state, city, village, category, requirements, womenOnly, created_at, updated_at, isActive)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), 1)`,
      [
        employer_id, 
        title, 
        description,
        jobType || 'Full-time',
        salary_min || null, 
        salary_max || null, 
        location_state, 
        location_city,
        village || null,
        category || 'General', 
        required_skills || null,
        women_only || 0
      ]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

// Get job by ID
exports.getJobById = async (jobId) => {
  try {
    const [rows] = await pool.execute(
      `SELECT jobs.*, users.name as employerName, users.email as employerEmail 
       FROM jobs 
       LEFT JOIN users ON jobs.employerId = users.id 
       WHERE jobs.id = ?`,
      [jobId]
    );
    return rows[0];
  } catch (error) {
    throw error;
  }
};

// Get all active jobs
exports.getAllJobs = async (limit = 5000, offset = 0) => {
  try {
    console.log(`📊 Fetching jobs from database (limit: ${limit}, offset: ${offset})`);
    const [rows] = await pool.query(
      `SELECT jobs.*, users.name as employerName, users.email as employerEmail 
       FROM jobs 
       LEFT JOIN users ON jobs.employerId = users.id 
       WHERE jobs.isActive = 1
       ORDER BY jobs.created_at DESC
       LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}`
    );
    console.log(`✅ Retrieved ${rows.length} jobs from database`);
    return rows;
  } catch (error) {
    console.error('❌ Error in getAllJobs:', error);
    throw error;
  }
};

// Get jobs by employer
exports.getJobsByEmployer = async (employerId) => {
  try {
    console.log('📥 getJobsByEmployer called with employerId:', employerId);
    const [rows] = await pool.execute(
      'SELECT * FROM jobs WHERE employerId = ? ORDER BY created_at DESC',
      [employerId]
    );
    console.log('✅ Found', rows.length, 'jobs for employer', employerId);
    return rows;
  } catch (error) {
    console.error('❌ Model error in getJobsByEmployer:', error);
    throw error;
  }
};

// Get jobs by location
exports.getJobsByLocation = async (state, city, limit = 20, offset = 0) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM jobs WHERE isActive = 1 AND state = ? AND city = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [state, city, parseInt(limit), parseInt(offset)]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

// Search jobs by multiple criteria
exports.searchJobs = async (filters, limit = 20, offset = 0) => {
  try {
    let sql = 'SELECT * FROM jobs WHERE isActive = 1';
    let params = [];

    if (filters.state) {
      sql += ' AND state = ?';
      params.push(filters.state);
    }
    if (filters.city) {
      sql += ' AND city = ?';
      params.push(filters.city);
    }
    if (filters.category) {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters.salary_min) {
      sql += ' AND salary_min >= ?';
      params.push(filters.salary_min);
    }
    if (filters.salary_max) {
      sql += ' AND salary_max <= ?';
      params.push(filters.salary_max);
    }
    if (filters.keyword) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      const keywordPattern = `%${filters.keyword}%`;
      params.push(keywordPattern, keywordPattern);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    throw error;
  }
};

// Update job
exports.updateJob = async (jobId, updateData) => {
  try {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await pool.execute(
      `UPDATE jobs SET ${setClause}, updated_at = NOW() WHERE id = ?`,
      [...values, jobId]
    );
    return await exports.getJobById(jobId);
  } catch (error) {
    throw error;
  }
};

// Close/close job posting
exports.closeJob = async (jobId) => {
  try {
    await pool.execute(
      `UPDATE jobs SET isActive = 0, updated_at = NOW() WHERE id = ?`,
      [jobId]
    );
  } catch (error) {
    throw error;
  }
};

// Delete job
exports.deleteJob = async (jobId) => {
  try {
    const [result] = await pool.execute(
      `DELETE FROM jobs WHERE id = ?`,
      [jobId]
    );
    return result.affectedRows;
  } catch (error) {
    throw error;
  }
};

// Get jobs by category
exports.getJobsByCategory = async (category, limit = 20, offset = 0) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM jobs WHERE isActive = 1 AND category = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [category, parseInt(limit), parseInt(offset)]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

// Count total active jobs
exports.countActiveJobs = async () => {
  try {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) as count FROM jobs WHERE isActive = 1`
    );
    return rows[0].count;
  } catch (error) {
    throw error;
  }
};

// Toggle like/unlike job (save/unsave)
exports.toggleLikeJob = async (userId, jobId) => {
  try {
    // Check if already liked
    const [existing] = await pool.execute(
      `SELECT * FROM saved_jobs WHERE userId = ? AND jobId = ? LIMIT 1`,
      [userId, jobId]
    );

    if (existing.length > 0) {
      // Unlike - remove from saved_jobs
      await pool.execute(
        `DELETE FROM saved_jobs WHERE userId = ? AND jobId = ?`,
        [userId, jobId]
      );
      return false; // unliked
    } else {
      // Like - add to saved_jobs
      await pool.execute(
        `INSERT INTO saved_jobs (userId, jobId, created_at) VALUES (?, ?, NOW())`,
        [userId, jobId]
      );
      return true; // liked
    }
  } catch (error) {
    throw error;
  }
};

// Get all liked jobs by user
exports.getLikedJobs = async (userId, limit = 20, offset = 0) => {
  try {
    const [rows] = await pool.execute(
      `SELECT jobs.*, saved_jobs.created_at as saved_at 
       FROM saved_jobs 
       JOIN jobs ON saved_jobs.jobId = jobs.id 
       WHERE saved_jobs.userId = ? 
       ORDER BY saved_jobs.created_at DESC 
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), parseInt(offset)]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

// Check if job is liked by user
exports.isJobLiked = async (userId, jobId) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM saved_jobs WHERE userId = ? AND jobId = ? LIMIT 1`,
      [userId, jobId]
    );
    return rows.length > 0;
  } catch (error) {
    throw error;
  }
};

module.exports = exports;
