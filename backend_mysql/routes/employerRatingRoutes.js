// Employer Rating Routes
const express = require('express');
const router = express.Router();
const employerRatingController = require('../controllers/employerRatingController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.post('/', authenticate, employerRatingController.createEmployerRating);
router.get('/employer/:employerId', employerRatingController.getEmployerRatings); // Public
router.get('/seeker/:employerId/:jobId', authenticate, employerRatingController.getSeekerEmployerRating);
router.get('/my-given', authenticate, employerRatingController.getSeekerGivenRatings);
router.get('/my', authenticate, employerRatingController.getMyEmployerRatings);
router.delete('/:ratingId', authenticate, employerRatingController.deleteEmployerRating);

module.exports = router;
