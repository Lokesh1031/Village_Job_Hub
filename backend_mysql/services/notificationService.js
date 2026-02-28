// Notification Service - Handles job matching and notification creation
const db = require('../config/db');

/**
 * Create notifications for job seekers when a new job is posted
 * Matches job with seekers' preferences
 */
async function notifyMatchingJobSeekers(jobId, jobData) {
  try {
    console.log('🔔 Creating notifications for new job:', jobId);

    // Get all job seekers who have notification preferences enabled
    const [seekers] = await db.query(
      `SELECT np.user_id, np.preferred_categories, np.preferred_locations, 
              np.preferred_job_types, np.salary_min, np.salary_max
       FROM notification_preferences np
       JOIN users u ON np.user_id = u.id
       WHERE u.role = 'seeker' AND np.notify_new_jobs = true`
    );

    console.log(`📊 Found ${seekers.length} job seekers with notifications enabled`);

    const notifications = [];
    
    for (const seeker of seekers) {
      // Check if job matches seeker's preferences
      if (jobMatchesPreferences(jobData, seeker)) {
        notifications.push([
          seeker.user_id,
          'new_job',
          `New Job: ${jobData.title}`,
          `A new ${jobData.jobType || 'job'} position has been posted in ${jobData.location_city || jobData.location_state}. ${jobData.salary_min ? `Salary: ₹${jobData.salary_min}-₹${jobData.salary_max || jobData.salary_min}` : ''}`,
          jobId,
          false
        ]);
      }
    }

    // Bulk insert notifications
    if (notifications.length > 0) {
      await db.query(
        `INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
         VALUES ?`,
        [notifications]
      );
      console.log(`✅ Created ${notifications.length} notifications for matching job seekers`);
    } else {
      console.log('ℹ️ No matching job seekers found');
    }

    return notifications.length;
  } catch (error) {
    console.error('❌ Error creating job notifications:', error);
    throw error;
  }
}

/**
 * Check if job matches seeker's preferences
 */
function jobMatchesPreferences(job, preferences) {
  // If seeker has no specific preferences, notify about all jobs
  const hasPreferences = 
    preferences.preferred_categories || 
    preferences.preferred_locations || 
    preferences.preferred_job_types ||
    preferences.salary_min ||
    preferences.salary_max;

  if (!hasPreferences) {
    return true; // Notify about all jobs if no preferences set
  }

  // Check category match
  if (preferences.preferred_categories) {
    try {
      const categories = JSON.parse(preferences.preferred_categories);
      if (categories.length > 0 && job.category) {
        if (!categories.includes(job.category)) {
          return false;
        }
      }
    } catch (e) {
      console.error('Error parsing categories:', e);
    }
  }

  // Check location match
  if (preferences.preferred_locations) {
    try {
      const locations = JSON.parse(preferences.preferred_locations);
      if (locations.length > 0) {
        const matchesLocation = locations.some(loc => {
          const stateMatch = !loc.state || loc.state === job.location_state;
          const cityMatch = !loc.city || loc.city === job.location_city;
          const villageMatch = !loc.village || loc.village === job.village;
          return stateMatch && cityMatch && villageMatch;
        });
        if (!matchesLocation) {
          return false;
        }
      }
    } catch (e) {
      console.error('Error parsing locations:', e);
    }
  }

  // Check job type match
  if (preferences.preferred_job_types) {
    try {
      const jobTypes = JSON.parse(preferences.preferred_job_types);
      if (jobTypes.length > 0 && job.jobType) {
        if (!jobTypes.includes(job.jobType)) {
          return false;
        }
      }
    } catch (e) {
      console.error('Error parsing job types:', e);
    }
  }

  // Check salary match
  if (preferences.salary_min && job.salary_max) {
    if (job.salary_max < preferences.salary_min) {
      return false;
    }
  }

  if (preferences.salary_max && job.salary_min) {
    if (job.salary_min > preferences.salary_max) {
      return false;
    }
  }

  return true; // Job matches all specified preferences
}

/**
 * Notify job seeker about application status change
 */
async function notifyApplicationStatus(applicationId, status, jobTitle, seekerId) {
  try {
    const statusMessages = {
      pending: `Your application for "${jobTitle}" is being reviewed`,
      shortlisted: `Great news! You've been shortlisted for "${jobTitle}"`,
      accepted: `Congratulations! Your application for "${jobTitle}" has been accepted`,
      rejected: `Your application for "${jobTitle}" was not selected this time`
    };

    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        seekerId,
        'application_status',
        `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        statusMessages[status] || `Your application status has been updated`,
        applicationId,
        false
      ]
    );

    console.log(`✅ Created application status notification for seeker ${seekerId}`);
  } catch (error) {
    console.error('❌ Error creating application status notification:', error);
    throw error;
  }
}

/**
 * Notify employer about new application
 */
async function notifyEmployerNewApplication(jobId, jobTitle, employerId, seekerName) {
  try {
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        employerId,
        'new_application',
        'New Job Application',
        `${seekerName} has applied for your job posting: "${jobTitle}"`,
        jobId,
        false
      ]
    );

    console.log(`✅ Created new application notification for employer ${employerId}`);
  } catch (error) {
    console.error('❌ Error creating employer notification:', error);
    throw error;
  }
}

/**
 * Create notification for message received
 */
async function notifyNewMessage(receiverId, senderName, messagePreview) {
  try {
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        receiverId,
        'new_message',
        `New message from ${senderName}`,
        messagePreview.substring(0, 100),
        null,
        false
      ]
    );

    console.log(`✅ Created message notification for user ${receiverId}`);
  } catch (error) {
    console.error('❌ Error creating message notification:', error);
    throw error;
  }
}

module.exports = {
  notifyMatchingJobSeekers,
  notifyApplicationStatus,
  notifyEmployerNewApplication,
  notifyNewMessage
};
