const mysql = require('mysql2/promise');
const config = require('./config/config');

async function fixRatingsTable() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: config.DB_HOST,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      database: config.DB_NAME
    });

    console.log('Connected to database...');

    // Check if job_ratings table exists
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'job_ratings'
    `, [config.DB_NAME]);

    if (tables.length === 0) {
      console.log('job_ratings table does not exist. Creating it...');
      
      // Create job_ratings table
      await connection.query(`
        CREATE TABLE IF NOT EXISTS job_ratings (
          id INT PRIMARY KEY AUTO_INCREMENT,
          job_id INT NOT NULL,
          seeker_id INT NOT NULL,
          employer_id INT NOT NULL,
          rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
          review TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
          FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE KEY unique_seeker_job (seeker_id, job_id)
        )
      `);
      
      console.log('✓ job_ratings table created successfully');
    } else {
      console.log('job_ratings table already exists');
      
      // Check if employer_id column exists
      const [columns] = await connection.query(`
        SELECT COLUMN_NAME 
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'job_ratings' AND COLUMN_NAME = 'employer_id'
      `, [config.DB_NAME]);
      
      if (columns.length === 0) {
        console.log('employer_id column missing. Adding it...');
        
        await connection.query(`
          ALTER TABLE job_ratings 
          ADD COLUMN employer_id INT NOT NULL AFTER seeker_id,
          ADD FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE
        `);
        
        console.log('✓ employer_id column added successfully');
      } else {
        console.log('employer_id column already exists');
      }
    }

    // Check and update jobs table
    const [jobsColumns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'jobs' AND COLUMN_NAME IN ('average_rating', 'total_ratings')
    `, [config.DB_NAME]);

    if (!jobsColumns.find(col => col.COLUMN_NAME === 'average_rating')) {
      await connection.query('ALTER TABLE jobs ADD COLUMN average_rating DECIMAL(3,2) DEFAULT 0.00');
      console.log('✓ average_rating column added to jobs table');
    }

    if (!jobsColumns.find(col => col.COLUMN_NAME === 'total_ratings')) {
      await connection.query('ALTER TABLE jobs ADD COLUMN total_ratings INT DEFAULT 0');
      console.log('✓ total_ratings column added to jobs table');
    }

    console.log('\n✅ All ratings table fixes completed successfully!');

  } catch (error) {
    console.error('❌ Error fixing ratings table:', error.message);
    console.error(error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\nDatabase connection closed.');
    }
  }
}

fixRatingsTable();
