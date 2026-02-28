// backend_mysql/controllers/applicationController.js
const applicationModel = require('../models/applicationModel');
const db = require('../config/db');

// Create new application
exports.createApplication = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    const { job_id, jobId } = req.body;
    const finalJobId = job_id || jobId;

    if (!finalJobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    // Check if already applied
    const hasApplied = await applicationModel.hasApplied(finalJobId, seekerId);
    if (hasApplied) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    const appId = await applicationModel.createApplication({
      job_id: finalJobId,
      seeker_id: seekerId
    });

    // Get job and employer details for notification
    const [jobDetails] = await db.query(
      'SELECT j.title, j.employer_id, u.name as seeker_name FROM jobs j JOIN users u ON u.id = ? WHERE j.id = ?',
      [seekerId, finalJobId]
    );

    if (jobDetails.length > 0) {
      const job = jobDetails[0];
      
      // Send notification to employer
      await db.query(
        `INSERT INTO notifications (user_id, type, title, message, related_id, related_type) 
         VALUES (?, 'application', ?, ?, ?, 'application')`,
        [
          job.employer_id,
          'New Job Application',
          `${job.seeker_name} has applied for your job: ${job.title}`,
          appId,
        ]
      );
      console.log('📬 Notification sent to employer:', job.employer_id);
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { id: appId }
    });
  } catch (error) {
    next(error);
  }
};

// Get application by ID
exports.getApplicationById = async (req, res, next) => {
  try {
    const { appId } = req.params;
    const application = await applicationModel.getApplicationById(appId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// Get applications for a job (employer only)
exports.getApplicationsByJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    console.log('🔍 Getting applications for job:', jobId);

    const applications = await applicationModel.getApplicationsByJob(jobId);
    console.log('📊 Found', applications.length, 'applications');

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    console.error('❌ Error in getApplicationsByJob controller:', error);
    next(error);
  }
};

// Get applications by seeker
exports.getApplicationsBySeeker = async (req, res, next) => {
  try {
    const seekerId = req.user.id;
    console.log('🔍 Getting applications for seeker:', seekerId);

    const applications = await applicationModel.getApplicationsBySeeker(seekerId);
    console.log('📊 Found', applications.length, 'applications');

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    console.error('❌ Error in getApplicationsBySeeker controller:', error);
    next(error);
  }
};

// Update application status
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { appId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['pending', 'accepted', 'rejected', 'under_review'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const updatedApplication = await applicationModel.updateApplicationStatus(appId, status);

    // Get application details for notification
    const [appDetails] = await db.query(
      `SELECT a.seeker_id, j.title, j.employer_id, u.name as employer_name 
       FROM applications a 
       JOIN jobs j ON a.job_id = j.id 
       JOIN users u ON j.employer_id = u.id 
       WHERE a.id = ?`,
      [appId]
    );

    if (appDetails.length > 0) {
      const app = appDetails[0];
      let notificationTitle = '';
      let notificationMessage = '';

      if (status === 'accepted') {
        notificationTitle = '✅ Application Accepted!';
        notificationMessage = `Congratulations! ${app.employer_name} has accepted your application for "${app.title}". You can now rate this job and employer.`;
      } else if (status === 'rejected') {
        notificationTitle = '❌ Application Status Updated';
        notificationMessage = `Your application for "${app.title}" has been rejected. Keep applying to other opportunities!`;
      } else if (status === 'shortlisted') {
        notificationTitle = '⭐ You\'ve Been Shortlisted!';
        notificationMessage = `Good news! ${app.employer_name} has shortlisted your application for "${app.title}".`;
      }

      if (notificationTitle) {
        // Send notification to job seeker
        await db.query(
          `INSERT INTO notifications (user_id, type, title, message, related_id, related_type) 
           VALUES (?, 'application_status', ?, ?, ?, 'application')`,
          [app.seeker_id, notificationTitle, notificationMessage, appId]
        );
        console.log(`📬 Notification sent to seeker ${app.seeker_id}: Status changed to ${status}`);
      }
    }

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

// Delete application
exports.deleteApplication = async (req, res, next) => {
  try {
    const { appId } = req.params;

    await applicationModel.deleteApplication(appId);

    res.json({
      success: true,
      message: 'Application deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get applications count by status
exports.getApplicationCountByStatus = async (req, res, next) => {
  try {
    const { jobId, status } = req.query;

    if (!jobId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Job ID and status are required'
      });
    }

    const count = await applicationModel.countByStatus(jobId, status);

    res.json({
      success: true,
      data: { count, status, jobId }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
