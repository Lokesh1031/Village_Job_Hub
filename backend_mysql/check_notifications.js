const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Lokesh',
    database: 'village_jobs'
  });
  
  console.log('Notifications table structure:');
  const [cols] = await conn.query('DESCRIBE notifications');
  cols.forEach(c => console.log(`  ${c.Field} (${c.Type})`));
  
  await conn.end();
})();
