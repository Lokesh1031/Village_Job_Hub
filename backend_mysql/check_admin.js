const mysql = require('mysql2/promise');
const config = require('./config/config');

(async () => {
  const conn = await mysql.createConnection({
    host: config.DB_HOST,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME
  });
  
  console.log('Checking for admin accounts...\n');
  
  const [admins] = await conn.query(
    'SELECT id, name, email, role FROM users WHERE role = ? LIMIT 5',
    ['admin']
  );
  
  if (admins.length === 0) {
    console.log('❌ No admin accounts found!');
    console.log('\nCreating default admin account...\n');
    
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await conn.query(
      `INSERT INTO users (name, email, password, phone, role, state, city) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Administrator', 'admin@villagejobs.com', hashedPassword, '9999999999', 'admin', 'Andhra Pradesh', 'Guntur']
    );
    
    console.log('✅ Admin account created successfully!\n');
    console.log('📧 Email: admin@villagejobs.com');
    console.log('🔑 Password: admin123\n');
  } else {
    console.log('✅ Found admin accounts:\n');
    admins.forEach((admin, index) => {
      console.log(`${index + 1}. Name: ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Role: ${admin.role}`);
      console.log('');
    });
    console.log('💡 If you forgot the password, you can reset it in the database');
    console.log('   Default password for seeded accounts is usually: password123\n');
  }
  
  await conn.end();
})();
