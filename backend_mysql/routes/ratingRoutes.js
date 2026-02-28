// Rating Routes
const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.post('/', authenticate, ratingController.createRating);
router.get('/job/:jobId', ratingController.getJobRatings); // Public - anyone can view ratings
router.get('/seeker/:jobId', authenticate, ratingController.getSeekerRating);
router.get('/my-ratings', authenticate, ratingController.getSeekerRatings);
router.get('/employer-ratings', authenticate, ratingController.getEmployerRatings);
router.delete('/:ratingId', authenticate, ratingController.deleteRating);

module.exports = router;
