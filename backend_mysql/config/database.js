// Database configuration
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'village_jobs_hub',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
pool.getConnection().then(connection => {
  console.log('✅ Database connected successfully');
  connection.release();
}).catch(error => {
  console.error('❌ Database connection error:', error);
});

module.exports = pool;
