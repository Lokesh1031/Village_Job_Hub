// backend_mysql/routes/complaintRoutes.js
const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authenticate } = require('../middlewares/auth');
const { authorizeRole } = require('../middlewares/role');

// All routes require authentication
router.use(authenticate);

// Admin only routes - MUST come before dynamic routes
router.get('/all', authorizeRole('admin'), complaintController.getAllComplaints);
router.get('/stats', authorizeRole('admin'), complaintController.getComplaintStats);
router.patch('/:complaintId/status', authorizeRole('admin'), complaintController.updateComplaintStatus);

// Create complaint
router.post('/', complaintController.createComplaint);

// Get user's complaints
router.get('/my', complaintController.getMyComplaints);

// Get complaints for a specific job (employer/admin)
router.get('/job/:jobId', complaintController.getJobComplaints);

// Get complaint by ID
router.get('/:complaintId', complaintController.getComplaintById);

// Delete complaint
router.delete('/:complaintId', complaintController.deleteComplaint);

module.exports = router;
