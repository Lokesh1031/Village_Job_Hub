const mysql = require('mysql2/promise');
const config = require('./config/config');

async function checkTables() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: config.DB_HOST,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      database: config.DB_NAME
    });

    console.log('Connected to database...\n');

    // Check all rating-related tables
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME LIKE '%rating%'
    `, [config.DB_NAME]);

    console.log('Rating-related tables found:');
    tables.forEach(table => {
      console.log(`  - ${table.TABLE_NAME}`);
    });

    // Check structure of each rating table
    for (const table of tables) {
      console.log(`\n${table.TABLE_NAME} columns:`);
      const [columns] = await connection.query(`
        SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_KEY
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
      `, [config.DB_NAME, table.TABLE_NAME]);
      
      columns.forEach(col => {
        console.log(`  - ${col.COLUMN_NAME} (${col.DATA_TYPE}) ${col.COLUMN_KEY ? '[' + col.COLUMN_KEY + ']' : ''}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkTables();
