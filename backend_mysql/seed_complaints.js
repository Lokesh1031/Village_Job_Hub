const mysql = require('mysql2/promise');
const config = require('./config/config');

async function seedComplaints() {
  const conn = await mysql.createConnection({
    host: config.DB_HOST,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME
  });

  console.log('Seeding test complaints...\n');

  // Get some user IDs and job IDs
  const [users] = await conn.query('SELECT id, role FROM users LIMIT 5');
  const [jobs] = await conn.query('SELECT id FROM jobs LIMIT 5');

  const seekers = users.filter(u => u.role === 'seeker');
  
  if (seekers.length === 0) {
    console.log('No seekers found. Please create some user accounts first.');
    await conn.end();
    return;
  }

  if (jobs.length === 0) {
    console.log('No jobs found. Please create some jobs first.');
    await conn.end();
    return;
  }

  const complaints = [
    {
      userId: seekers[0].id,
      jobId: jobs[0]?.id,
      complaintType: 'job_issue',
      subject: 'Job posting has incorrect salary information',
      description: 'The salary range mentioned in the job posting does not match what was discussed during the interview. This is misleading and wastes applicants time.',
      priority: 'high',
      status: 'pending'
    },
    {
      userId: seekers[0].id,
      jobId: null,
      complaintType: 'technical',
      subject: 'Unable to upload resume',
      description: 'I am trying to upload my resume but the upload button is not working. I have tried multiple browsers and the issue persists.',
      priority: 'medium',
      status: 'investigating'
    },
    {
      userId: seekers[1]?.id || seekers[0].id,
      jobId: jobs[1]?.id,
      complaintType: 'user_behavior',
      subject: 'Employer not responding to messages',
      description: 'I applied for this job 2 weeks ago and sent multiple follow-up messages but the employer has not responded at all. Very unprofessional behavior.',
      priority: 'medium',
      status: 'pending'
    },
    {
      userId: seekers[2]?.id || seekers[0].id,
      jobId: null,
      complaintType: 'fraud',
      subject: 'Suspicious job posting asking for payment',
      description: 'A job posting is asking applicants to pay a registration fee of Rs. 5000. This seems like a scam and should be investigated immediately.',
      priority: 'urgent',
      status: 'investigating'
    },
    {
      userId: seekers[1]?.id || seekers[0].id,
      jobId: jobs[2]?.id,
      complaintType: 'payment_dispute',
      subject: 'Salary not paid as promised',
      description: 'I completed the work as per the agreement but the employer is refusing to pay the full amount. Need urgent help to resolve this.',
      priority: 'urgent',
      status: 'resolved'
    },
    {
      userId: seekers[0].id,
      jobId: null,
      complaintType: 'technical',
      subject: 'Cannot reset password',
      description: 'The password reset email is not arriving even after multiple attempts. Checked spam folder too.',
      priority: 'low',
      status: 'closed'
    }
  ];

  for (const complaint of complaints) {
    try {
      await conn.query(
        `INSERT INTO complaints (userId, jobId, complaintType, subject, description, priority, status, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [complaint.userId, complaint.jobId, complaint.complaintType, complaint.subject, 
         complaint.description, complaint.priority, complaint.status]
      );
      console.log(`✓ Added: ${complaint.subject}`);
    } catch (error) {
      console.error(`✗ Error adding complaint: ${error.message}`);
    }
  }

  // Show summary
  const [count] = await conn.query('SELECT COUNT(*) as count FROM complaints');
  console.log(`\n✅ Total complaints in database: ${count[0].count}`);

  await conn.end();
}

seedComplaints().catch(console.error);
