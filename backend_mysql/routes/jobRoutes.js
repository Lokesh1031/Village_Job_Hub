// backend_mysql/routes/jobRoutes.js
const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticate } = require('../middlewares/auth');

// Public routes
router.get('/', jobController.getAllJobs);
router.get('/search', jobController.searchJobs);
router.get('/location', jobController.getJobsByLocation);
router.get('/category/:category', jobController.getJobsByCategory);
router.get('/:jobId', jobController.getJobById);

// Protected routes (employer)
router.post('/', authenticate, jobController.createJob);
router.put('/:jobId', authenticate, jobController.updateJob);
router.patch('/:jobId/close', authenticate, jobController.closeJob);
router.delete('/:jobId', authenticate, jobController.deleteJob);
router.get('/employer/jobs', authenticate, jobController.getJobsByEmployer);
router.get('/my/posted', authenticate, jobController.getJobsByEmployer);

// Protected routes (job seeker - liked jobs)
router.post('/:jobId/like', authenticate, jobController.toggleLikeJob);
router.get('/liked/all', authenticate, jobController.getLikedJobs);
router.get('/:jobId/liked', authenticate, jobController.isJobLiked);

module.exports = router;
