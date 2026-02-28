import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import RoleSelection from './pages/RoleSelection';
import SeekerDashboard from './pages/SeekerDashboardNew';
import EmployerDashboard from './pages/EmployerDashboard';
import JobDetails from './pages/JobDetails';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdminDashboard';
import NotificationPreferences from './pages/NotificationPreferences';
import EmployerRatingsPage from './pages/EmployerRatingsPage';
import SeekerRatingsPage from './pages/SeekerRatingsPage';
import EmployerQuestionsPage from './pages/EmployerQuestionsPage';
import MyApplicationsPage from './pages/MyApplicationsPage';
import ComplaintsManagement from './pages/ComplaintsManagement';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/role-selection" element={<RoleSelection />} />
          <Route path="/seeker-dashboard" element={<SeekerDashboard />} />
          <Route path="/employer-dashboard" element={<EmployerDashboard />} />
          <Route path="/job/:id" element={<JobDetails />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/notification-preferences" element={<NotificationPreferences />} />
          <Route path="/employer-ratings" element={<EmployerRatingsPage />} />
          <Route path="/seeker-ratings" element={<SeekerRatingsPage />} />
          <Route path="/employer-questions" element={<EmployerQuestionsPage />} />
          <Route path="/my-applications" element={<MyApplicationsPage />} />
          <Route path="/complaints" element={<ComplaintsManagement />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
