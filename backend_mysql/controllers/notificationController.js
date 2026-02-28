// backend_mysql/controllers/notificationController.js
const db = require('../config/db');

// Create notification
exports.createNotification = async (req, res, next) => {
  try {
    const { user_id, type, title, message, related_id } = req.body;

    if (!user_id || !type || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'User ID, type, title, and message are required'
      });
    }

    const [result] = await db.query(
      `INSERT INTO notifications (user_id, type, title, message, related_id, is_read) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, type, title, message, related_id || null, false]
    );

    res.status(201).json({
      success: true,
      message: 'Notification created',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    next(error);
  }
};

// Get user notifications
exports.getUserNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    console.log('📋 Fetching notifications for user:', userId);

    const [notifications] = await db.query(
      `SELECT * FROM notifications 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );

    console.log(`✅ Found ${notifications.length} notifications`);

    res.json({
      success: true,
      data: notifications,
      pagination: { page, limit }
    });
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    next(error);
  }
};

// Get unread notifications count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT COUNT(*) as count FROM notifications 
       WHERE user_id = ? AND is_read = false`,
      [userId]
    );

    const count = rows[0].count || 0;
    console.log(`🔔 User ${userId} has ${count} unread notifications`);

    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('❌ Error getting unread count:', error);
    next(error);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    await db.query(
      `UPDATE notifications SET is_read = true WHERE id = ?`,
      [notificationId]
    );

    console.log(`✅ Notification ${notificationId} marked as read`);

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('❌ Error marking notification as read:', error);
    next(error);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await db.query(
      `UPDATE notifications SET is_read = true 
       WHERE user_id = ? AND is_read = false`,
      [userId]
    );

    console.log(`✅ All notifications marked as read for user ${userId}`);

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('❌ Error marking all as read:', error);
    next(error);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    await db.query(
      `DELETE FROM notifications WHERE id = ?`,
      [notificationId]
    );

    console.log(`✅ Notification ${notificationId} deleted`);

    res.json({
      success: true,
      message: 'Notification deleted'
    });
  } catch (error) {
    console.error('❌ Error deleting notification:', error);
    next(error);
  }
};

// Delete all notifications for user
exports.deleteAllNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await db.query(
      `DELETE FROM notifications WHERE user_id = ?`,
      [userId]
    );

    console.log(`✅ All notifications deleted for user ${userId}`);

    res.json({
      success: true,
      message: 'All notifications deleted'
    });
  } catch (error) {
    console.error('❌ Error deleting all notifications:', error);
    next(error);
  }
};

module.exports = exports;
