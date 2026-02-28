// Script to create notification_preferences table
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createTable() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_jobs'
    });

    console.log('✅ Connected to database');

    // Create notification_preferences table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notification_preferences (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        notify_new_jobs BOOLEAN DEFAULT TRUE,
        notify_application_status BOOLEAN DEFAULT TRUE,
        notify_messages BOOLEAN DEFAULT TRUE,
        
        preferred_categories TEXT,
        preferred_locations TEXT,
        preferred_job_types TEXT,
        salary_min INT,
        salary_max INT,
        
        email_notifications BOOLEAN DEFAULT TRUE,
        push_notifications BOOLEAN DEFAULT TRUE,
        
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_preference (user_id),
        INDEX idx_user (user_id)
      )
    `);

    console.log('✅ notification_preferences table created successfully');

    // Check if notifications table needs updates
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM notifications LIKE 'user_id'
    `);

    if (columns.length === 0) {
      console.log('🔄 Updating notifications table...');
      
      // Add user_id column if it doesn't exist
      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS user_id INT AFTER id
      `).catch(err => console.log('user_id column may already exist'));

      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS type VARCHAR(50) AFTER message
      `).catch(err => console.log('type column may already exist'));

      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS title VARCHAR(255) AFTER type
      `).catch(err => console.log('title column may already exist'));

      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS related_id INT AFTER title
      `).catch(err => console.log('related_id column may already exist'));

      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE AFTER related_id
      `).catch(err => console.log('is_read column may already exist'));

      await connection.query(`
        ALTER TABLE notifications 
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER is_read
      `).catch(err => console.log('created_at column may already exist'));

      // Copy data from old columns to new if they exist
      try {
        await connection.query(`
          UPDATE notifications SET user_id = userId WHERE user_id IS NULL AND userId IS NOT NULL
        `);
      } catch (err) {
        console.log('Data copy not needed or already done');
      }

      console.log('✅ notifications table updated successfully');
    }

    // Insert default preferences for existing job seekers
    await connection.query(`
      INSERT IGNORE INTO notification_preferences (user_id, notify_new_jobs)
      SELECT id, TRUE FROM users WHERE role = 'seeker'
    `);

    console.log('✅ Default preferences created for existing job seekers');
    console.log('\n🎉 Database migration completed successfully!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createTable();
