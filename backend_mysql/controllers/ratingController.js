// Rating Controller - Handle job ratings
const db = require('../config/db');

// Create or update a rating
exports.createRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { job_id, employer_id, rating, review } = req.body;

    console.log('⭐ Creating rating:', { seekerId, job_id, rating });

    // Validation
    if (!job_id || !employer_id || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Job ID, Employer ID, and rating are required'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Check if job exists
    const [jobs] = await db.query('SELECT id FROM jobs WHERE id = ?', [job_id]);
    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if seeker has already rated this job
    const [existingRating] = await db.query(
      'SELECT id FROM job_ratings WHERE seeker_id = ? AND job_id = ?',
      [seekerId, job_id]
    );

    if (existingRating.length > 0) {
      // Update existing rating
      await db.query(
        'UPDATE job_ratings SET rating = ?, review = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [rating, review || null, existingRating[0].id]
      );
      console.log('✅ Rating updated successfully');
    } else {
      // Insert new rating
      await db.query(
        'INSERT INTO job_ratings (job_id, seeker_id, employer_id, rating, review) VALUES (?, ?, ?, ?, ?)',
        [job_id, seekerId, employer_id, rating, review || null]
      );
      console.log('✅ New rating created successfully');
    }

    // Update job's average rating
    await updateJobAverageRating(job_id);

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully'
    });
  } catch (error) {
    console.error('❌ Error creating rating:', error);
    next(error);
  }
};

// Get ratings for a job
exports.getJobRatings = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    console.log('📋 Fetching ratings for job:', jobId);

    const [ratings] = await db.query(
      `SELECT 
        jr.id, jr.rating, jr.review, jr.created_at,
        u.name as seeker_name, u.profile_image
      FROM job_ratings jr
      JOIN users u ON jr.seeker_id = u.id
      WHERE jr.job_id = ?
      ORDER BY jr.created_at DESC
      LIMIT ? OFFSET ?`,
      [jobId, limit, offset]
    );

    const [countResult] = await db.query(
      'SELECT COUNT(*) as total FROM job_ratings WHERE job_id = ?',
      [jobId]
    );

    console.log(`✅ Found ${ratings.length} ratings`);

    res.json({
      success: true,
      data: ratings,
      pagination: {
        page,
        limit,
        total: countResult[0].total
      }
    });
  } catch (error) {
    console.error('❌ Error fetching ratings:', error);
    next(error);
  }
};

// Get rating by seeker for a specific job
exports.getSeekerRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { jobId } = req.params;

    console.log('🔍 Checking rating for seeker:', seekerId, 'job:', jobId);

    const [rating] = await db.query(
      'SELECT * FROM job_ratings WHERE seeker_id = ? AND job_id = ?',
      [seekerId, jobId]
    );

    res.json({
      success: true,
      data: rating.length > 0 ? rating[0] : null
    });
  } catch (error) {
    console.error('❌ Error fetching seeker rating:', error);
    next(error);
  }
};

// Get all ratings by a seeker
exports.getSeekerRatings = async (req, res, next) => {
  try {
    const seekerId = req.user.id;

    console.log('📋 Fetching all ratings by seeker:', seekerId);

    const [ratings] = await db.query(
      `SELECT 
        jr.*, 
        j.title as job_title,
        e.name as employer_name
      FROM job_ratings jr
      JOIN jobs j ON jr.job_id = j.id
      JOIN users e ON jr.employer_id = e.id
      WHERE jr.seeker_id = ?
      ORDER BY jr.created_at DESC`,
      [seekerId]
    );

    res.json({
      success: true,
      data: ratings
    });
  } catch (error) {
    console.error('❌ Error fetching seeker ratings:', error);
    next(error);
  }
};

// Get ratings received by an employer
exports.getEmployerRatings = async (req, res, next) => {
  try {
    const employerId = req.user.id;

    console.log('📋 Fetching ratings for employer:', employerId);

    const [ratings] = await db.query(
      `SELECT 
        jr.*,
        j.title as job_title,
        u.name as seeker_name
      FROM job_ratings jr
      JOIN jobs j ON jr.job_id = j.id
      JOIN users u ON jr.seeker_id = u.id
      WHERE jr.employer_id = ?
      ORDER BY jr.created_at DESC`,
      [employerId]
    );

    res.json({
      success: true,
      data: ratings
    });
  } catch (error) {
    console.error('❌ Error fetching employer ratings:', error);
    next(error);
  }
};

// Delete a rating
exports.deleteRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { ratingId } = req.params;

    console.log('🗑️ Deleting rating:', ratingId);

    // Check if rating belongs to the seeker
    const [rating] = await db.query(
      'SELECT job_id FROM job_ratings WHERE id = ? AND seeker_id = ?',
      [ratingId, seekerId]
    );

    if (rating.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found or unauthorized'
      });
    }

    const jobId = rating[0].job_id;

    // Delete rating
    await db.query('DELETE FROM job_ratings WHERE id = ?', [ratingId]);

    // Update job's average rating
    await updateJobAverageRating(jobId);

    console.log('✅ Rating deleted successfully');

    res.json({
      success: true,
      message: 'Rating deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting rating:', error);
    next(error);
  }
};

// Helper function to update job's average rating
async function updateJobAverageRating(jobId) {
  try {
    const [stats] = await db.query(
      `SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as total_ratings
      FROM job_ratings
      WHERE job_id = ?`,
      [jobId]
    );

    const avgRating = stats[0].avg_rating || 0;
    const totalRatings = stats[0].total_ratings || 0;

    await db.query(
      'UPDATE jobs SET average_rating = ?, total_ratings = ? WHERE id = ?',
      [parseFloat(avgRating).toFixed(2), totalRatings, jobId]
    );

    console.log(`✅ Updated job ${jobId} rating: ${avgRating.toFixed(2)} (${totalRatings} reviews)`);
  } catch (error) {
    console.error('❌ Error updating job average rating:', error);
    throw error;
  }
}
