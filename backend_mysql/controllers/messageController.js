const db = require('../config/database');

// Send a message
exports.sendMessage = async (req, res, next) => {
  try {
    const senderId = req.user.id;
    const { receiverId, message } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Receiver ID and message are required' 
      });
    }

    const query = 'INSERT INTO messages (senderId, receiverId, message, timestamp) VALUES (?, ?, ?, NOW())';
    const [result] = await db.query(query, [senderId, receiverId, message]);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        id: result.insertId,
        senderId,
        receiverId,
        message
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get conversation between two users
exports.getConversation = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { otherUserId } = req.params;

    const query = `
      SELECT * FROM messages 
      WHERE (senderId = ? AND receiverId = ?) 
         OR (senderId = ? AND receiverId = ?)
      ORDER BY timestamp ASC
    `;
    const [messages] = await db.query(query, [userId, otherUserId, otherUserId, userId]);

    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all conversations for a user
exports.getAllConversations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT DISTINCT 
        CASE 
          WHEN senderId = ? THEN receiverId 
          ELSE senderId 
        END as otherUserId
      FROM messages 
      WHERE senderId = ? OR receiverId = ?
    `;
    const [conversations] = await db.query(query, [userId, userId, userId]);

    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT COUNT(*) as count FROM messages 
      WHERE receiverId = ?
    `;
    const [result] = await db.query(query, [userId]);

    res.json({
      success: true,
      data: { count: result[0]?.count || 0 }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = exports;
