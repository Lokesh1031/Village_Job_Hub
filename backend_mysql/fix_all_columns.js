const mysql = require('mysql2/promise');
const config = require('./config/config');

async function fixDatabaseColumns() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: config.DB_HOST,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      database: config.DB_NAME
    });

    console.log('Connected to database...\n');

    // Fix notifications table - add user_id as alias or rename
    console.log('1. Checking notifications table...');
    const [notifCols] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'notifications'
    `, [config.DB_NAME]);
    
    const hasUserId = notifCols.some(col => col.COLUMN_NAME === 'user_id');
    const hasUserIdCamel = notifCols.some(col => col.COLUMN_NAME === 'userId');
    
    if (!hasUserId && hasUserIdCamel) {
      console.log('  Found userId (camelCase), renaming to user_id (snake_case)...');
      await connection.query('ALTER TABLE notifications CHANGE userId user_id INT NOT NULL');
      console.log('  ✓ Renamed userId to user_id');
    } else if (hasUserId) {
      console.log('  ✓ user_id column already exists');
    }

    // Check if isRead should be is_read
    const hasIsRead = notifCols.some(col => col.COLUMN_NAME === 'is_read');
    const hasIsReadCamel = notifCols.some(col => col.COLUMN_NAME === 'isRead');
    
    if (!hasIsRead && hasIsReadCamel) {
      console.log('  Found isRead (camelCase), renaming to is_read (snake_case)...');
      await connection.query('ALTER TABLE notifications CHANGE isRead is_read TINYINT(1) DEFAULT 0');
      console.log('  ✓ Renamed isRead to is_read');
    }

    // Verify job_ratings table
    console.log('\n2. Checking job_ratings table...');
    const [jobRatingsCols] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'job_ratings'
    `, [config.DB_NAME]);
    
    const hasEmployerId = jobRatingsCols.some(col => col.COLUMN_NAME === 'employer_id');
    const hasJobId = jobRatingsCols.some(col => col.COLUMN_NAME === 'job_id');
    const hasSeekerId = jobRatingsCols.some(col => col.COLUMN_NAME === 'seeker_id');
    
    console.log('  Columns check:');
    console.log(`    ✓ job_id: ${hasJobId ? 'EXISTS' : 'MISSING'}`);
    console.log(`    ✓ seeker_id: ${hasSeekerId ? 'EXISTS' : 'MISSING'}`);
    console.log(`    ✓ employer_id: ${hasEmployerId ? 'EXISTS' : 'MISSING'}`);

    // Verify employer_ratings table
    console.log('\n3. Checking employer_ratings table...');
    const [empRatingsCols] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'employer_ratings'
    `, [config.DB_NAME]);
    
    const empHasEmployerId = empRatingsCols.some(col => col.COLUMN_NAME === 'employer_id');
    const empHasJobId = empRatingsCols.some(col => col.COLUMN_NAME === 'job_id');
    const empHasSeekerId = empRatingsCols.some(col => col.COLUMN_NAME === 'seeker_id');
    
    console.log('  Columns check:');
    console.log(`    ✓ employer_id: ${empHasEmployerId ? 'EXISTS' : 'MISSING'}`);
    console.log(`    ✓ job_id: ${empHasJobId ? 'EXISTS' : 'MISSING'}`);
    console.log(`    ✓ seeker_id: ${empHasSeekerId ? 'EXISTS' : 'MISSING'}`);

    console.log('\n✅ All database column checks completed!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\nDatabase connection closed.');
    }
  }
}

fixDatabaseColumns();
