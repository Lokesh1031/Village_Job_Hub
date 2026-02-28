# 🏘️ Village Jobs Hub - Daily Wage Job Portal

A comprehensive full-stack web application connecting job seekers with employers in rural and urban areas across India. Built with React, Node.js, Express, and MySQL.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [User Roles](#user-roles)
- [Key Features Explained](#key-features-explained)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**Village Jobs Hub** is a modern job portal designed specifically for connecting daily wage workers and job seekers in villages, towns, and cities with employers across India. The platform supports multiple languages, hierarchical location-based job filtering (State → City → Village), real-time chat, ratings, notifications, and comprehensive application tracking.

### 🌟 Key Highlights

- **🌍 Location-Based Job Search**: Hierarchical filtering by State, City, and Village
- **💬 Real-Time Chat**: Direct communication between job seekers and employers
- **⭐ Dual Rating System**: Rate both jobs and employers
- **🔔 Smart Notifications**: Get notified about application status changes
- **📋 Application Tracking**: Complete dashboard to track all job applications
- **👩 Women-Focused Jobs**: Special category for women-only opportunities
- **💰 Daily Wage Support**: Specialized features for daily wage jobs
- **🗺️ Interactive Maps**: Google Maps / OpenStreetMap integration for job locations
- **🌐 Multi-Language**: Support for English, Hindi, and Telugu

---

## ✨ Features

### For Job Seekers

1. **Job Discovery**
   - Browse jobs by location (State → City → Village)
   - Filter by category (Construction, Agriculture, Healthcare, etc.)
   - Filter by job type (Full-time, Part-time, Daily Wage, Contract)
   - Search by keywords
   - Women-only job filtering

2. **Application Management**
   - Apply to jobs with one click
   - Track application status (Pending, Shortlisted, Accepted, Rejected)
   - View color-coded status badges
   - Receive notifications on status changes
   - View application history

3. **Rating & Review**
   - Rate jobs after application acceptance
   - Rate employers based on experience
   - View ratings from other job seekers
   - Edit or delete your ratings

4. **Communication**
   - Real-time chat with employers
   - Ask questions about jobs
   - Direct contact via email

5. **Profile & Preferences**
   - Manage personal profile
   - Set notification preferences
   - View liked jobs
   - Track applied jobs

### For Employers

1. **Job Posting**
   - Create detailed job listings
   - Set location (State, City, Village)
   - Define salary range
   - Mark women-only jobs
   - Set job type and category

2. **Application Management**
   - View all applicants for each job
   - Filter by status
   - Accept, reject, or shortlist candidates
   - Automatic notifications to applicants

3. **Communication**
   - Answer job-related questions
   - Centralized questions dashboard
   - Real-time chat with applicants

4. **Reputation Management**
   - View ratings received
   - Track job ratings
   - Monitor employer ratings
   - Build credibility

### Admin Features

- User management
- Job moderation
- Complaint handling
- Analytics dashboard
- System monitoring

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Internationalization**: i18next
- **Styling**: CSS3 with custom styles
- **Maps**: Google Maps API / OpenStreetMap

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL 8.0
- **ORM**: MySQL2 (Promise-based)
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Security**: bcrypt, cors, helmet
- **Environment**: dotenv

### DevOps & Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Containerization**: Docker (optional)
- **Reverse Proxy**: Nginx (optional)

---

## 📁 Project Structure

```
csp_project_eg/
├── backend_mysql/              # Backend API Server
│   ├── config/                 # Database & app configuration
│   │   ├── db.js              # MySQL connection
│   │   └── config.js          # App settings
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   ├── ratingController.js
│   │   ├── notificationController.js
│   │   └── ...
│   ├── models/                # Database models
│   │   ├── userModel.js
│   │   ├── jobModel.js
│   │   ├── applicationModel.js
│   │   └── ...
│   ├── routes/                # API routes
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── ...
│   ├── middlewares/           # Express middlewares
│   │   ├── auth.js           # JWT authentication
│   │   ├── role.js           # Role-based access
│   │   └── upload.js         # File uploads
│   ├── migrations/            # Database migrations
│   ├── seed/                  # Seed data
│   ├── server.js             # Entry point
│   └── package.json
│
├── frontend/                  # React Frontend
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── api/              # API client
│   │   │   └── api.js
│   │   ├── components/       # Reusable components
│   │   │   ├── NotificationBell.jsx
│   │   │   ├── ChatWidget.jsx
│   │   │   ├── RatingModal.jsx
│   │   │   ├── EmployerRatingModal.jsx
│   │   │   └── ...
│   │   ├── contexts/         # React contexts
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/            # Custom hooks
│   │   │   └── useAuth.js
│   │   ├── pages/            # Page components
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── SeekerDashboardNew.jsx
│   │   │   ├── EmployerDashboard.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   ├── MyApplicationsPage.jsx
│   │   │   ├── EmployerRatingsPage.jsx
│   │   │   ├── SeekerRatingsPage.jsx
│   │   │   └── ...
│   │   ├── styles/           # CSS files
│   │   ├── App.jsx           # Root component
│   │   └── main.jsx          # Entry point
│   ├── .env                  # Environment variables
│   ├── package.json
│   └── vite.config.js
│
├── START.bat                 # Windows startup script
├── START.ps1                 # PowerShell startup script
├── docker-compose.yml        # Docker configuration
└── README.md                 # This file
```

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v16.x or higher ([Download](https://nodejs.org/))
- **npm**: v8.x or higher (comes with Node.js)
- **MySQL**: v8.0 or higher ([Download](https://dev.mysql.com/downloads/mysql/))
- **Git**: For version control ([Download](https://git-scm.com/))

### System Requirements

- **OS**: Windows 10/11, macOS, or Linux
- **RAM**: Minimum 4GB
- **Storage**: 1GB free space

---

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd csp_project_eg
```

### Step 2: Database Setup

1. **Start MySQL Server**

2. **Create Database**
   ```sql
   CREATE DATABASE village_jobs;
   ```

3. **Run Migrations**
   - Navigate to `backend_mysql/migrations/`
   - Execute SQL files in order:
   ```bash
   mysql -u root -p village_jobs < backend_mysql/migrations/001_initial_schema.sql
   mysql -u root -p village_jobs < backend_mysql/migrations/002_add_features.sql
   # ... run all migration files
   ```

4. **Seed Data (Optional)**
   ```bash
   cd backend_mysql
   node seed_comprehensive_data.js
   ```

### Step 3: Backend Installation

```bash
cd backend_mysql
npm install
```

### Step 4: Frontend Installation

```bash
cd ../frontend
npm install
```

---

## ⚙️ Configuration

### Backend Configuration

Create `.env` file in `backend_mysql/` directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=village_jobs
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### Frontend Configuration

Create `.env` file in `frontend/` directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:4000/api

# Google Maps API Key (Optional)
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# App Configuration
VITE_APP_NAME=Village Jobs Hub
VITE_APP_VERSION=1.0.0
```

**Note**: Google Maps is optional. If no API key is provided, the app uses OpenStreetMap as fallback.

---

## 🎮 Running the Application

### Option 1: Quick Start (Windows)

Double-click `START.bat` file in the project root. This will:
1. Check and install dependencies
2. Start backend server on port 4000
3. Start frontend server on port 5173
4. Open browser automatically

### Option 2: Manual Start

#### Start Backend
```bash
cd backend_mysql
npm start
# or for development with auto-reload
npm run dev
```

Backend will run on: http://localhost:4000

#### Start Frontend
```bash
cd frontend
npm run dev
```

Frontend will run on: http://localhost:5173

### Option 3: Using Docker (Optional)

```bash
docker-compose up
```

---

## 👥 User Roles

### 1. Job Seeker
**Registration Fields:**
- Name, Email, Password
- Phone Number
- Location (State, City, Village)
- Skills
- Experience

**Capabilities:**
- Search and browse jobs
- Apply to jobs
- Track application status
- Rate jobs and employers
- Chat with employers
- Ask questions about jobs

### 2. Employer
**Registration Fields:**
- Company Name
- Email, Password
- Phone Number
- Location
- Industry/Category

**Capabilities:**
- Post job listings
- Manage applications
- Accept/Reject/Shortlist candidates
- Answer job questions
- Chat with applicants
- View ratings

### 3. Admin
**Capabilities:**
- Monitor all activities
- Moderate content
- Handle complaints
- View analytics
- Manage users

---

## 🔑 Key Features Explained

### 1. Notification System

**When Notifications Are Sent:**
- Job seeker applies → Employer gets notified
- Employer changes status → Seeker gets notified
  - **Accepted**: "Congratulations! You can now rate this job and employer."
  - **Rejected**: "Don't give up! Keep applying for other opportunities."
  - **Shortlisted**: "You've been shortlisted! The employer is reviewing your application."

**Implementation:**
- Real-time notification bell icon
- Badge showing unread count
- Persistent storage in database
- Click to mark as read

### 2. Application Status Tracking

**Status Flow:**
```
Pending → Shortlisted → Accepted/Rejected
```

**Color Coding:**
- 🟢 **Accepted**: Green
- 🔴 **Rejected**: Red
- 🟠 **Shortlisted**: Orange
- ⚫ **Pending**: Gray
- 🟣 **Under Review**: Purple

**Features:**
- My Applications page with filter tabs
- Statistics dashboard
- Quick actions (View Job, Rate if Accepted)
- Status-specific messages

### 3. Rating System

**Two Types of Ratings:**

**a) Job Ratings:**
- Rate job quality, salary, work environment
- 1-5 star rating
- Optional text review
- Visible to all users

**b) Employer Ratings:**
- Rate employer professionalism, communication, payment
- 1-5 star rating
- Optional text review
- Helps build employer reputation

**Smart Validation:**
- Rating buttons only appear after application is **accepted**
- Prevents spam and ensures genuine reviews
- Edit/Delete your ratings anytime

### 4. Hierarchical Location System

**Three-Level Filtering:**
```
State → City → Village/Area
```

**Features:**
- Dynamic dropdown population
- Google Maps / OpenStreetMap integration
- Job count per location
- Click location on map to filter

### 5. Real-Time Chat

**Features:**
- One-on-one messaging
- Real-time updates
- Message history
- Typing indicators
- Online status

**Use Cases:**
- Discuss job details
- Schedule interviews
- Ask clarifications
- Negotiate terms

### 6. Questions & Answers

**Workflow:**
1. Job seeker asks question on job page
2. Question saved to database
3. Employer sees question in centralized dashboard
4. Employer answers question
5. Answer displayed publicly on job page

**Benefits:**
- Reduces repetitive employer communication
- Helps other seekers with same questions
- Builds transparency

---

## 📡 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "seeker",
  "phone": "9876543210",
  "state": "Andhra Pradesh",
  "city": "Guntur"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Job Endpoints

#### Get All Jobs
```http
GET /jobs
Authorization: Bearer {token}
```

#### Get Job Details
```http
GET /jobs/:id
Authorization: Bearer {token}
```

#### Create Job (Employer Only)
```http
POST /jobs
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Construction Worker",
  "description": "...",
  "category": "Construction",
  "jobType": "Daily Wage",
  "salary_min": 500,
  "salary_max": 800,
  "state": "Andhra Pradesh",
  "city": "Guntur",
  "village": "Pedakakani"
}
```

### Application Endpoints

#### Submit Application
```http
POST /applications
Authorization: Bearer {token}
Content-Type: application/json

{
  "jobId": 123
}
```

#### Get My Applications
```http
GET /applications/my
Authorization: Bearer {token}
```

#### Update Application Status (Employer Only)
```http
PATCH /applications/:id/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "accepted"
}
```

### Rating Endpoints

#### Submit Job Rating
```http
POST /ratings
Authorization: Bearer {token}
Content-Type: application/json

{
  "job_id": 123,
  "rating": 5,
  "review": "Great job opportunity!"
}
```

#### Submit Employer Rating
```http
POST /employer-ratings
Authorization: Bearer {token}
Content-Type: application/json

{
  "employer_id": 456,
  "job_id": 123,
  "rating": 4,
  "review": "Professional employer"
}
```

### Notification Endpoints

#### Get My Notifications
```http
GET /notifications
Authorization: Bearer {token}
```

#### Mark Notification as Read
```http
PATCH /notifications/:id/read
Authorization: Bearer {token}
```

---

## 🗄️ Database Schema

### Core Tables

#### users
- `id` (Primary Key)
- `name`, `email`, `password`
- `role` (seeker/employer/admin)
- `phone`, `state`, `city`, `village`
- `created_at`, `updated_at`

#### jobs
- `id` (Primary Key)
- `employer_id` (Foreign Key → users)
- `title`, `description`, `category`
- `jobType`, `salary_min`, `salary_max`
- `state`, `city`, `village`
- `womenOnly` (boolean)
- `status` (active/closed)
- `created_at`, `updated_at`

#### applications
- `id` (Primary Key)
- `jobId` (Foreign Key → jobs)
- `seekerId` (Foreign Key → users)
- `status` (pending/shortlisted/accepted/rejected)
- `applied_at`, `updated_at`

#### ratings
- `id` (Primary Key)
- `job_id` (Foreign Key → jobs)
- `seeker_id` (Foreign Key → users)
- `rating` (1-5)
- `review` (text)
- `created_at`

#### employer_ratings
- `id` (Primary Key)
- `employer_id` (Foreign Key → users)
- `seeker_id` (Foreign Key → users)
- `job_id` (Foreign Key → jobs)
- `rating` (1-5)
- `review` (text)
- `created_at`

#### notifications
- `id` (Primary Key)
- `user_id` (Foreign Key → users)
- `type`, `title`, `message`
- `related_id`, `related_type`
- `is_read` (boolean)
- `created_at`

#### messages
- `id` (Primary Key)
- `sender_id` (Foreign Key → users)
- `receiver_id` (Foreign Key → users)
- `message` (text)
- `is_read` (boolean)
- `created_at`

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Cannot connect to database"
**Solution:**
- Check MySQL is running: `mysql -u root -p`
- Verify credentials in `backend_mysql/.env`
- Ensure database exists: `CREATE DATABASE village_jobs;`

#### 2. "Port 4000 already in use"
**Solution:**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :4000
kill -9 <PID>
```

#### 3. "Rating buttons not appearing"
**Solution:**
- Ensure application status is 'accepted'
- Check browser console for errors
- Clear browser cache and reload

#### 4. "Google Maps not showing"
**Solution:**
- Set `VITE_GOOGLE_MAPS_API_KEY` in `frontend/.env`
- Restart frontend server after changing `.env`
- If no key, OpenStreetMap will be used automatically

#### 5. "Unknown column 'employer_id'"
**Solution:**
- Run all database migrations
- Check table schema matches expected structure
- Backend might be using wrong column name (should match DB exactly)

### Debug Mode

Enable detailed logging:

**Backend:**
```env
NODE_ENV=development
DEBUG=true
```

**Frontend:**
Open browser console (F12) and check for:
- API request/response logs
- Error messages
- State changes

---

## 📊 Performance Optimization

### Database Indexes
```sql
CREATE INDEX idx_jobs_location ON jobs(state, city, village);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_seeker ON applications(seekerId);
```

### Caching (Optional)
- Use Redis for session storage
- Cache frequently accessed job listings
- Cache location data

### Frontend Optimization
- Lazy load components
- Implement infinite scroll for job listings
- Optimize images (WebP format)
- Code splitting with React.lazy()

---

## 🔒 Security Best Practices

1. **Authentication**
   - JWT tokens with expiration
   - Secure password hashing (bcrypt)
   - HTTP-only cookies for tokens

2. **Input Validation**
   - Sanitize all user inputs
   - SQL injection prevention (parameterized queries)
   - XSS protection

3. **CORS**
   - Whitelist frontend URL only
   - Restrict API access

4. **Rate Limiting**
   - Limit login attempts
   - API request throttling

5. **Environment Variables**
   - Never commit `.env` files
   - Use different keys for production

---

## 📈 Future Enhancements

### Planned Features

- [ ] Email notifications
- [ ] SMS alerts for application updates
- [ ] Advanced job matching algorithm
- [ ] Interview scheduling system
- [ ] Resume builder
- [ ] Video profile support
- [ ] Payment gateway integration
- [ ] Job application analytics
- [ ] Mobile app (React Native)
- [ ] Multi-tenant support
- [ ] AI-powered job recommendations
- [ ] Background verification
- [ ] Skill assessment tests

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Code Style

- Follow ESLint rules
- Use meaningful variable names
- Add comments for complex logic
- Write unit tests for new features

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Development Team

**Project Lead**: [Your Name]
**Backend Developer**: [Name]
**Frontend Developer**: [Name]
**Database Administrator**: [Name]
**UI/UX Designer**: [Name]

---

## 📞 Support

For support, email: support@villagejobshub.com

Or join our community:
- Discord: [Link]
- Slack: [Link]
- Forum: [Link]

---

## 🙏 Acknowledgments

- React Team for the amazing framework
- Express.js community
- MySQL team
- All open-source contributors
- Beta testers and early users

---

## 📚 Additional Resources

- **User Guide**: [COMPLETE_USER_GUIDE.md](COMPLETE_USER_GUIDE.md)
- **API Reference**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Database Schema**: [DATABASE_SETUP_GUIDE.md](DATABASE_SETUP_GUIDE.md)
- **Deployment Guide**: [DEPLOYMENT.md](DEPLOYMENT.md)
- **Testing Guide**: [TESTING.md](TESTING.md)

---

## 🎉 Quick Links

- **Live Demo**: http://localhost:5173 (after setup)
- **API Documentation**: http://localhost:4000/api-docs
- **Admin Panel**: http://localhost:5173/admin
- **GitHub Issues**: [Report Bug](https://github.com/your-repo/issues)

---

**Made with ❤️ for connecting rural India to employment opportunities**

---

## Version History

### v1.0.0 (Current)
- Initial release
- Core job portal features
- Application tracking system
- Rating and review system
- Real-time notifications
- Chat functionality
- Location-based filtering
- Multi-language support

### v0.9.0 (Beta)
- Beta testing phase
- Bug fixes and optimizations

### v0.5.0 (Alpha)
- Alpha release
- Basic features implementation

---

**Last Updated**: November 10, 2025
**Status**: Production Ready ✅
