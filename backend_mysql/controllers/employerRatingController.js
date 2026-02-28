// Employer Rating Controller - Handle employer ratings from job seekers
const db = require('../config/db');

// Create or update employer rating
exports.createEmployerRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { employer_id, job_id, rating, review } = req.body;

    console.log('⭐ Creating employer rating:', { seekerId, employer_id, job_id, rating });

    // Validation
    if (!employer_id || !job_id || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Employer ID, Job ID, and rating are required'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Verify the job exists and belongs to the employer
    const [jobs] = await db.query(
      'SELECT employer_id FROM jobs WHERE id = ?',
      [job_id]
    );

    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (jobs[0].employer_id !== parseInt(employer_id)) {
      return res.status(400).json({
        success: false,
        message: 'Job does not belong to this employer'
      });
    }

    // Check if seeker has applied for this job
    const [applications] = await db.query(
      'SELECT id FROM applications WHERE job_id = ? AND seeker_id = ?',
      [job_id, seekerId]
    );

    if (applications.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'You must apply for this job before rating the employer'
      });
    }

    // Check if already rated
    const [existingRating] = await db.query(
      'SELECT id FROM employer_ratings WHERE seeker_id = ? AND employer_id = ? AND job_id = ?',
      [seekerId, employer_id, job_id]
    );

    if (existingRating.length > 0) {
      // Update existing rating
      await db.query(
        'UPDATE employer_ratings SET rating = ?, review = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [rating, review || null, existingRating[0].id]
      );
      console.log('✅ Employer rating updated successfully');
    } else {
      // Insert new rating
      await db.query(
        'INSERT INTO employer_ratings (employer_id, seeker_id, job_id, rating, review) VALUES (?, ?, ?, ?, ?)',
        [employer_id, seekerId, job_id, rating, review || null]
      );
      console.log('✅ New employer rating created successfully');
    }

    // Update employer's average rating
    await updateEmployerAverageRating(employer_id);

    res.status(200).json({
      success: true,
      message: 'Employer rating submitted successfully'
    });
  } catch (error) {
    console.error('❌ Error creating employer rating:', error);
    next(error);
  }
};

// Get ratings for an employer
exports.getEmployerRatings = async (req, res, next) => {
  try {
    const { employerId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    console.log('📋 Fetching ratings for employer:', employerId);

    const [ratings] = await db.query(
      `SELECT 
        er.id, er.rating, er.review, er.created_at,
        u.name as seeker_name, u.profile_image,
        j.title as job_title
      FROM employer_ratings er
      JOIN users u ON er.seeker_id = u.id
      JOIN jobs j ON er.job_id = j.id
      WHERE er.employer_id = ?
      ORDER BY er.created_at DESC
      LIMIT ? OFFSET ?`,
      [employerId, limit, offset]
    );

    const [countResult] = await db.query(
      'SELECT COUNT(*) as total FROM employer_ratings WHERE employer_id = ?',
      [employerId]
    );

    // Get employer's average rating
    const [employerData] = await db.query(
      'SELECT average_rating, total_ratings FROM users WHERE id = ?',
      [employerId]
    );

    console.log(`✅ Found ${ratings.length} ratings for employer`);

    res.json({
      success: true,
      data: {
        ratings,
        average_rating: employerData[0]?.average_rating || 0,
        total_ratings: employerData[0]?.total_ratings || 0
      },
      pagination: {
        page,
        limit,
        total: countResult[0].total
      }
    });
  } catch (error) {
    console.error('❌ Error fetching employer ratings:', error);
    next(error);
  }
};

// Get seeker's rating for a specific employer on a specific job
exports.getSeekerEmployerRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { employerId, jobId } = req.params;

    console.log('🔍 Checking employer rating:', { seekerId, employerId, jobId });

    const [rating] = await db.query(
      'SELECT * FROM employer_ratings WHERE seeker_id = ? AND employer_id = ? AND job_id = ?',
      [seekerId, employerId, jobId]
    );

    res.json({
      success: true,
      data: rating.length > 0 ? rating[0] : null
    });
  } catch (error) {
    console.error('❌ Error fetching seeker employer rating:', error);
    next(error);
  }
};

// Get all employer ratings given by a seeker
exports.getSeekerGivenRatings = async (req, res, next) => {
  try {
    const seekerId = req.user.id;

    console.log('📋 Fetching all employer ratings by seeker:', seekerId);

    const [ratings] = await db.query(
      `SELECT 
        er.*,
        u.name as employer_name,
        j.title as job_title
      FROM employer_ratings er
      JOIN users u ON er.employer_id = u.id
      JOIN jobs j ON er.job_id = j.id
      WHERE er.seeker_id = ?
      ORDER BY er.created_at DESC`,
      [seekerId]
    );

    res.json({
      success: true,
      data: ratings
    });
  } catch (error) {
    console.error('❌ Error fetching seeker given ratings:', error);
    next(error);
  }
};

// Get employer ratings received (for employer dashboard)
exports.getMyEmployerRatings = async (req, res, next) => {
  try {
    const employerId = req.user.id;

    console.log('📋 Fetching ratings received by employer:', employerId);

    const [ratings] = await db.query(
      `SELECT 
        er.*,
        u.name as seeker_name, u.profile_image,
        j.title as job_title
      FROM employer_ratings er
      JOIN users u ON er.seeker_id = u.id
      JOIN jobs j ON er.job_id = j.id
      WHERE er.employer_id = ?
      ORDER BY er.created_at DESC`,
      [employerId]
    );

    // Get average rating
    const [avgData] = await db.query(
      'SELECT average_rating, total_ratings FROM users WHERE id = ?',
      [employerId]
    );

    res.json({
      success: true,
      data: {
        ratings,
        average_rating: avgData[0]?.average_rating || 0,
        total_ratings: avgData[0]?.total_ratings || 0
      }
    });
  } catch (error) {
    console.error('❌ Error fetching my employer ratings:', error);
    next(error);
  }
};

// Delete an employer rating
exports.deleteEmployerRating = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { ratingId } = req.params;

    console.log('🗑️ Deleting employer rating:', ratingId);

    // Check if rating belongs to the seeker
    const [rating] = await db.query(
      'SELECT employer_id FROM employer_ratings WHERE id = ? AND seeker_id = ?',
      [ratingId, seekerId]
    );

    if (rating.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found or unauthorized'
      });
    }

    const employerId = rating[0].employer_id;

    // Delete rating
    await db.query('DELETE FROM employer_ratings WHERE id = ?', [ratingId]);

    // Update employer's average rating
    await updateEmployerAverageRating(employerId);

    console.log('✅ Employer rating deleted successfully');

    res.json({
      success: true,
      message: 'Employer rating deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting employer rating:', error);
    next(error);
  }
};

// Helper function to update employer's average rating
async function updateEmployerAverageRating(employerId) {
  try {
    const [stats] = await db.query(
      `SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as total_ratings
      FROM employer_ratings
      WHERE employer_id = ?`,
      [employerId]
    );

    const avgRating = stats[0].avg_rating || 0;
    const totalRatings = stats[0].total_ratings || 0;

    await db.query(
      'UPDATE users SET average_rating = ?, total_ratings = ? WHERE id = ?',
      [parseFloat(avgRating).toFixed(2), totalRatings, employerId]
    );

    console.log(`✅ Updated employer ${employerId} rating: ${avgRating.toFixed(2)} (${totalRatings} reviews)`);
  } catch (error) {
    console.error('❌ Error updating employer average rating:', error);
    throw error;
  }
}
