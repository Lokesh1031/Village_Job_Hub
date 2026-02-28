// Admin Controller - Handle admin operations
const db = require('../config/db');

// Get platform statistics
exports.getStats = async (req, res, next) => {
  try {
    // Get total users count
    const [usersCount] = await db.query('SELECT COUNT(*) as count FROM users');
    
    // Get total jobs count
    const [jobsCount] = await db.query('SELECT COUNT(*) as count FROM jobs');
    
    // Get total applications count
    const [applicationsCount] = await db.query('SELECT COUNT(*) as count FROM applications');
    
    // Get complaints count
    const [complaintsCount] = await db.query('SELECT COUNT(*) as count FROM complaints');
    
    // Get pending complaints count
    const [pendingComplaints] = await db.query(
      'SELECT COUNT(*) as count FROM complaints WHERE status = ?',
      ['pending']
    );
    
    // Get users by role
    const [usersByRole] = await db.query(`
      SELECT 
        role,
        COUNT(*) as count
      FROM users
      GROUP BY role
    `);
    
    // Get job statistics
    const [jobStats] = await db.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
      FROM jobs
    `);
    
    // Get application statistics
    const [appStats] = await db.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
      FROM applications
    `);
    
    // Get recent activity (last 30 days)
    const [recentUsers] = await db.query(`
      SELECT COUNT(*) as count 
      FROM users 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const [recentJobs] = await db.query(`
      SELECT COUNT(*) as count 
      FROM jobs 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);
    
    const [recentApplications] = await db.query(`
      SELECT COUNT(*) as count 
      FROM applications 
      WHERE applied_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    // Get rating statistics
    const [jobRatingsCount] = await db.query('SELECT COUNT(*) as count, AVG(rating) as avgRating FROM job_ratings');
    const [employerRatingsCount] = await db.query('SELECT COUNT(*) as count, AVG(rating) as avgRating FROM employer_ratings');
    
    // Get complaint statistics by status
    const [complaintsByStatus] = await db.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM complaints
      GROUP BY status
    `);
    
    // Get complaint statistics by priority
    const [complaintsByPriority] = await db.query(`
      SELECT 
        priority,
        COUNT(*) as count
      FROM complaints
      GROUP BY priority
    `);
    
    // Get jobs by category
    const [jobsByCategory] = await db.query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM jobs
      GROUP BY category
      ORDER BY count DESC
      LIMIT 5
    `);

    const stats = {
      totalUsers: usersCount[0].count,
      totalJobs: jobsCount[0].count,
      totalApplications: applicationsCount[0].count,
      totalComplaints: complaintsCount[0].count,
      pendingComplaints: pendingComplaints[0].count,
      usersByRole: usersByRole.reduce((acc, item) => {
        acc[item.role] = item.count;
        return acc;
      }, {}),
      jobStats: jobStats[0],
      applicationStats: appStats[0],
      complaintStats: {
        total: complaintsCount[0].count,
        byStatus: complaintsByStatus.reduce((acc, item) => {
          acc[item.status] = item.count;
          return acc;
        }, {}),
        byPriority: complaintsByPriority.reduce((acc, item) => {
          acc[item.priority] = item.count;
          return acc;
        }, {})
      },
      ratingStats: {
        jobRatings: {
          total: jobRatingsCount[0].count || 0,
          average: parseFloat(jobRatingsCount[0].avgRating || 0).toFixed(1)
        },
        employerRatings: {
          total: employerRatingsCount[0].count || 0,
          average: parseFloat(employerRatingsCount[0].avgRating || 0).toFixed(1)
        }
      },
      jobsByCategory: jobsByCategory,
      recentActivity: {
        users: recentUsers[0].count,
        jobs: recentJobs[0].count,
        applications: recentApplications[0].count
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// Get all users with filters
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id, name, email, phone, role, state, city, 
        created_at, average_rating, total_ratings
      FROM users
      WHERE 1=1
    `;
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM users WHERE 1=1';
    const countParams = [];

    if (role) {
      countQuery += ' AND role = ?';
      countParams.push(role);
    }

    if (search) {
      countQuery += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const searchPattern = `%${search}%`;
      countParams.push(searchPattern, searchPattern, searchPattern);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const totalCount = countResult[0].count;

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all jobs with filters
exports.getAllJobs = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        j.id, j.title, j.description, j.category, j.salary_min, j.salary_max,
        j.status, j.created_at, j.location_state, j.location_city,
        u.name as employer_name, u.email as employer_email,
        (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as application_count
      FROM jobs j
      LEFT JOIN users u ON j.employer_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND j.status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND j.category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (j.title LIKE ? OR j.description LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    query += ' ORDER BY j.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [jobs] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM jobs WHERE 1=1';
    const countParams = [];

    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }

    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }

    if (search) {
      countQuery += ' AND (title LIKE ? OR description LIKE ?)';
      const searchPattern = `%${search}%`;
      countParams.push(searchPattern, searchPattern);
    }

    const [countResult] = await db.query(countQuery, countParams);
    const totalCount = countResult[0].count;

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const [users] = await db.query('SELECT id, role FROM users WHERE id = ?', [userId]);
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting another admin
    if (users[0].role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Delete user (cascading deletes will handle related data)
    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Update user role (admin only)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['admin', 'employer', 'seeker'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be admin, employer, or seeker'
      });
    }

    // Check if user exists
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);

    res.json({
      success: true,
      message: 'User role updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Delete job (admin only)
exports.deleteJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Check if job exists
    const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ?', [jobId]);
    
    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Delete job (cascading deletes will handle applications)
    await db.query('DELETE FROM jobs WHERE id = ?', [jobId]);

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Update job status (admin only)
exports.updateJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status } = req.body;

    if (!['active', 'closed', 'draft'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, closed, or draft'
      });
    }

    // Check if job exists
    const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ?', [jobId]);
    
    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    await db.query('UPDATE jobs SET status = ? WHERE id = ?', [status, jobId]);

    res.json({
      success: true,
      message: 'Job status updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
