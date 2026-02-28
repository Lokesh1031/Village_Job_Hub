const mysql = require('mysql2/promise');
const config = require('./config/config');

(async () => {
  const conn = await mysql.createConnection({
    host: config.DB_HOST,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME
  });
  
  console.log('Complaints table structure:');
  const [cols] = await conn.query('DESCRIBE complaints');
  cols.forEach(c => console.log(`  ${c.Field} (${c.Type})`));
  
  await conn.end();
})();
