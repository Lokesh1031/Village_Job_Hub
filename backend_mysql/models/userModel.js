// backend_mysql/models/userModel.js
const pool = require('../config/db');

// Create a new user
exports.createUser = async (userData) => {
  const { email, password, name, role, phone, state, city, language } = userData;
  try {
    const [result] = await pool.query(
      'INSERT INTO users (email, password, name, role, phone, state, city, language, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [email, password, name, role, phone || null, state || null, city || null, language || 'en']
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

// Find user by email
exports.findByEmail = async (email) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

// Find user by ID
exports.findById = async (id) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

// Get all users (for admin)
exports.getAllUsers = async (limit = 20, offset = 0) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, email, name, role, phone, state, city, language, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

// Get users by role
exports.getUsersByRole = async (role, limit = 20, offset = 0) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, email, name, role, phone, state, city, language, created_at FROM users WHERE role = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [role, limit, offset]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

// Update user profile
exports.updateProfile = async (userId, updateData) => {
  try {
    const { name, phone, state, city, language, bio, skills } = updateData;
    const updates = [];
    const values = [];
    
    if (name) { updates.push('name = ?'); values.push(name); }
    if (phone !== undefined) { updates.push('phone = ?'); values.push(phone); }
    if (state !== undefined) { updates.push('state = ?'); values.push(state); }
    if (city !== undefined) { updates.push('city = ?'); values.push(city); }
    if (language) { updates.push('language = ?'); values.push(language); }
    if (bio !== undefined) { updates.push('bio = ?'); values.push(bio); }
    if (skills !== undefined) { updates.push('skills = ?'); values.push(skills); }
    
    updates.push('updated_at = NOW()');
    values.push(userId);
    
    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    return await exports.findById(userId);
  } catch (error) {
    throw error;
  }
};

// Update user password
exports.updatePassword = async (userId, hashedPassword) => {
  try {
    await pool.query(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, userId]
    );
  } catch (error) {
    throw error;
  }
};

// Delete user
exports.deleteUser = async (userId) => {
  try {
    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows;
  } catch (error) {
    throw error;
  }
};

// Count users by role
exports.countByRole = async (role) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = ?', [role]);
    return rows[0].count;
  } catch (error) {
    throw error;
  }
};

// Update terms acceptance
exports.updateTermsAcceptance = async (userId) => {
  try {
    await pool.query(
      'UPDATE users SET terms_accepted = TRUE, terms_accepted_at = NOW(), updated_at = NOW() WHERE id = ?',
      [userId]
    );
  } catch (error) {
    throw error;
  }
};

module.exports = exports;
