// Notification Preferences Controller
const db = require('../config/db');

/**
 * Get user's notification preferences
 */
exports.getPreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log('📋 Fetching preferences for user:', userId);

    const [rows] = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = ?',
      [userId]
    );

    let preferences = rows[0];

    // Create default preferences if none exist
    if (!preferences) {
      console.log('📝 Creating default preferences for user:', userId);
      await db.query(
        `INSERT INTO notification_preferences 
        (user_id, notify_new_jobs, notify_application_status, notify_messages, 
         email_notifications, push_notifications) 
        VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, true, true, true, true, true]
      );

      const [newRows] = await db.query(
        'SELECT * FROM notification_preferences WHERE user_id = ?',
        [userId]
      );
      preferences = newRows[0];
    }

    // Parse JSON fields
    if (preferences.preferred_categories) {
      try {
        preferences.preferred_categories = JSON.parse(preferences.preferred_categories);
      } catch (e) {
        preferences.preferred_categories = [];
      }
    } else {
      preferences.preferred_categories = [];
    }

    if (preferences.preferred_locations) {
      try {
        preferences.preferred_locations = JSON.parse(preferences.preferred_locations);
      } catch (e) {
        preferences.preferred_locations = [];
      }
    } else {
      preferences.preferred_locations = [];
    }

    if (preferences.preferred_job_types) {
      try {
        preferences.preferred_job_types = JSON.parse(preferences.preferred_job_types);
      } catch (e) {
        preferences.preferred_job_types = [];
      }
    } else {
      preferences.preferred_job_types = [];
    }

    console.log('✅ Preferences fetched successfully');
    res.json({
      success: true,
      data: preferences
    });
  } catch (error) {
    console.error('❌ Error fetching preferences:', error);
    next(error);
  }
};

/**
 * Update notification preferences
 */
exports.updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log('💾 Updating preferences for user:', userId);
    console.log('📦 Request body:', req.body);

    const {
      notify_new_jobs,
      notify_application_status,
      notify_messages,
      preferred_categories,
      preferred_locations,
      preferred_job_types,
      salary_min,
      salary_max,
      email_notifications,
      push_notifications
    } = req.body;

    // Check if preferences exist
    const [existingRows] = await db.query(
      'SELECT id FROM notification_preferences WHERE user_id = ?',
      [userId]
    );

    const exists = existingRows.length > 0;

    if (exists) {
      // Update existing preferences
      console.log('🔄 Updating existing preferences');
      
      const updateFields = [];
      const updateValues = [];

      if (notify_new_jobs !== undefined) {
        updateFields.push('notify_new_jobs = ?');
        updateValues.push(notify_new_jobs);
      }
      if (notify_application_status !== undefined) {
        updateFields.push('notify_application_status = ?');
        updateValues.push(notify_application_status);
      }
      if (notify_messages !== undefined) {
        updateFields.push('notify_messages = ?');
        updateValues.push(notify_messages);
      }
      if (email_notifications !== undefined) {
        updateFields.push('email_notifications = ?');
        updateValues.push(email_notifications);
      }
      if (push_notifications !== undefined) {
        updateFields.push('push_notifications = ?');
        updateValues.push(push_notifications);
      }

      // Handle array fields
      if (preferred_categories !== undefined) {
        updateFields.push('preferred_categories = ?');
        updateValues.push(Array.isArray(preferred_categories) ? JSON.stringify(preferred_categories) : null);
      }
      if (preferred_locations !== undefined) {
        updateFields.push('preferred_locations = ?');
        updateValues.push(Array.isArray(preferred_locations) ? JSON.stringify(preferred_locations) : null);
      }
      if (preferred_job_types !== undefined) {
        updateFields.push('preferred_job_types = ?');
        updateValues.push(Array.isArray(preferred_job_types) ? JSON.stringify(preferred_job_types) : null);
      }

      // Handle salary
      if (salary_min !== undefined) {
        updateFields.push('salary_min = ?');
        updateValues.push(salary_min || null);
      }
      if (salary_max !== undefined) {
        updateFields.push('salary_max = ?');
        updateValues.push(salary_max || null);
      }

      // Add updated_at
      updateFields.push('updated_at = NOW()');
      updateValues.push(userId); // For WHERE clause

      const query = `UPDATE notification_preferences SET ${updateFields.join(', ')} WHERE user_id = ?`;
      await db.query(query, updateValues);
      
      console.log('✅ Preferences updated successfully');
    } else {
      // Insert new preferences
      console.log('📝 Creating new preferences');
      
      await db.query(
        `INSERT INTO notification_preferences 
        (user_id, notify_new_jobs, notify_application_status, notify_messages,
         preferred_categories, preferred_locations, preferred_job_types,
         salary_min, salary_max, email_notifications, push_notifications)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          notify_new_jobs !== undefined ? notify_new_jobs : true,
          notify_application_status !== undefined ? notify_application_status : true,
          notify_messages !== undefined ? notify_messages : true,
          Array.isArray(preferred_categories) ? JSON.stringify(preferred_categories) : null,
          Array.isArray(preferred_locations) ? JSON.stringify(preferred_locations) : null,
          Array.isArray(preferred_job_types) ? JSON.stringify(preferred_job_types) : null,
          salary_min || null,
          salary_max || null,
          email_notifications !== undefined ? email_notifications : true,
          push_notifications !== undefined ? push_notifications : true
        ]
      );
      
      console.log('✅ Preferences created successfully');
    }

    res.json({
      success: true,
      message: 'Notification preferences updated successfully'
    });
  } catch (error) {
    console.error('❌ Error updating preferences:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update preferences'
    });
  }
};

/**
 * Reset preferences to defaults
 */
exports.resetPreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log('🔄 Resetting preferences for user:', userId);

    await db.query(
      `UPDATE notification_preferences 
       SET notify_new_jobs = ?, 
           notify_application_status = ?,
           notify_messages = ?,
           preferred_categories = NULL,
           preferred_locations = NULL,
           preferred_job_types = NULL,
           salary_min = NULL,
           salary_max = NULL,
           email_notifications = ?,
           push_notifications = ?,
           updated_at = NOW()
       WHERE user_id = ?`,
      [true, true, true, true, true, userId]
    );

    console.log('✅ Preferences reset successfully');
    res.json({
      success: true,
      message: 'Preferences reset to defaults'
    });
  } catch (error) {
    console.error('❌ Error resetting preferences:', error);
    next(error);
  }
};

module.exports = exports;
