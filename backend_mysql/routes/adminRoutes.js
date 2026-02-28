// Admin Routes - Admin-only endpoints
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middlewares/auth');
const { authorizeRole } = require('../middlewares/role');

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorizeRole('admin'));

// Dashboard statistics
router.get('/stats', adminController.getStats);

// User management
router.get('/users', adminController.getAllUsers);
router.delete('/users/:userId', adminController.deleteUser);
router.patch('/users/:userId/role', adminController.updateUserRole);

// Job management
router.get('/jobs', adminController.getAllJobs);
router.delete('/jobs/:jobId', adminController.deleteJob);
router.patch('/jobs/:jobId/status', adminController.updateJobStatus);

module.exports = router;
