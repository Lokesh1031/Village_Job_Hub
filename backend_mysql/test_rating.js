const axios = require('axios');

async function testRating() {
  try {
    // First, login to get a token (using a test seeker account)
    console.log('1. Logging in...');
    const loginRes = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'seeker1@example.com', // Adjust this to a real seeker account
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    console.log('✓ Login successful, token received');

    // Test creating a rating
    console.log('\n2. Creating a rating...');
    const ratingRes = await axios.post(
      'http://localhost:4000/api/ratings',
      {
        job_id: 1, // Adjust to a real job ID
        employer_id: 2, // Adjust to a real employer ID
        rating: 4,
        review: 'Test review from script'
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('✓ Rating created successfully:');
    console.log(JSON.stringify(ratingRes.data, null, 2));

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response?.data) {
      console.error('Full error:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testRating();
