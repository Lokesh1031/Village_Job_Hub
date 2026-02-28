// backend_mysql/controllers/locationController.js
const pool = require('../config/db');

// Get all unique states from jobs
exports.getStates = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT DISTINCT state FROM jobs WHERE state IS NOT NULL ORDER BY state ASC'
    );
    const states = rows.map(row => row.state);
    
    res.json({
      success: true,
      data: states
    });
  } catch (error) {
    next(error);
  }
};

// Get cities for a specific state
exports.getCities = async (req, res, next) => {
  try {
    const { state } = req.query;
    
    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State parameter is required'
      });
    }

    const [rows] = await pool.query(
      'SELECT DISTINCT city FROM jobs WHERE state = ? AND city IS NOT NULL ORDER BY city ASC',
      [state]
    );
    const cities = rows.map(row => row.city);
    
    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    next(error);
  }
};

// Get villages/areas for a specific city
exports.getVillages = async (req, res, next) => {
  try {
    const { state, city } = req.query;
    
    if (!state || !city) {
      return res.status(400).json({
        success: false,
        message: 'State and city parameters are required'
      });
    }

    const [rows] = await pool.query(
      'SELECT DISTINCT village FROM jobs WHERE state = ? AND city = ? AND village IS NOT NULL ORDER BY village ASC',
      [state, city]
    );
    const villages = rows.map(row => row.village);
    
    res.json({
      success: true,
      data: villages
    });
  } catch (error) {
    next(error);
  }
};

// Get coordinates for all locations
exports.getCoordinates = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT state, city, latitude, longitude FROM location_coordinates ORDER BY state, city'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    next(error);
  }
};

// Get coordinates for a specific location
exports.getLocationCoordinates = async (req, res, next) => {
  try {
    const { state, city } = req.query;
    
    if (!state || !city) {
      return res.status(400).json({
        success: false,
        message: 'State and city parameters are required'
      });
    }

    const [rows] = await pool.query(
      'SELECT latitude, longitude FROM location_coordinates WHERE state = ? AND city = ?',
      [state, city]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Location coordinates not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// Get job count by location
exports.getJobCountByLocation = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        state, 
        city, 
        COUNT(*) as job_count 
      FROM jobs 
      WHERE isActive = true 
      GROUP BY state, city 
      ORDER BY job_count DESC
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
