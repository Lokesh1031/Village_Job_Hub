const mysql = require('mysql2/promise');
const config = require('./config/config');

(async () => {
  const conn = await mysql.createConnection({
    host: config.DB_HOST,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME
  });
  
  const [tables] = await conn.query('SHOW TABLES LIKE "ratings"');
  console.log('Tables matching "ratings":', tables);
  
  if (tables.length > 0) {
    console.log('\nChecking ratings table structure:');
    const [columns] = await conn.query('DESCRIBE ratings');
    columns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });
  }
  
  await conn.end();
})();
