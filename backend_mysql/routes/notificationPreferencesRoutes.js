// Notification Preferences Routes
const express = require('express');
const router = express.Router();
const notificationPreferencesController = require('../controllers/notificationPreferencesController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.get('/', authenticate, notificationPreferencesController.getPreferences);
router.put('/', authenticate, notificationPreferencesController.updatePreferences);
router.post('/reset', authenticate, notificationPreferencesController.resetPreferences);

module.exports = router;
