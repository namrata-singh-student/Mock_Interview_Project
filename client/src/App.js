import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Interviewers from './pages/Interviewers';
import Bookings from './pages/Bookings';
import Feedback from './pages/Feedback';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Interviewer specific pages
import InterviewerDashboard from './pages/interviewer/InterviewerDashboard';
import CreateSlot from './pages/interviewer/CreateSlot';
import MySlots from './pages/interviewer/MySlots';
import MyBookings from './pages/interviewer/MyBookings';
import CreateFeedback from './pages/interviewer/CreateFeedback';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
            <Navbar />
            
            <main className="min-h-screen">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/interviewers" element={<Interviewers />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                
                <Route path="/bookings" element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Bookings />
                  </ProtectedRoute>
                } />
                
                <Route path="/feedback" element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Feedback />
                  </ProtectedRoute>
                } />
                
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />
                
                {/* Interviewer Routes */}
                <Route path="/interviewer/dashboard" element={
                  <ProtectedRoute allowedRoles={['interviewer']}>
                    <InterviewerDashboard />
                  </ProtectedRoute>
                } />
                
                <Route path="/interviewer/slots/create" element={
                  <ProtectedRoute allowedRoles={['interviewer']}>
                    <CreateSlot />
                  </ProtectedRoute>
                } />
                
                <Route path="/interviewer/slots" element={
                  <ProtectedRoute allowedRoles={['interviewer']}>
                    <MySlots />
                  </ProtectedRoute>
                } />
                
                <Route path="/interviewer/bookings" element={
                  <ProtectedRoute allowedRoles={['interviewer']}>
                    <MyBookings />
                  </ProtectedRoute>
                } />
                
                <Route path="/interviewer/feedback/create/:bookingId" element={
                  <ProtectedRoute allowedRoles={['interviewer']}>
                    <CreateFeedback />
                  </ProtectedRoute>
                } />
                
                {/* Catch all route */}
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </main>
            
            <Footer />
            
            {/* Toast Notifications */}
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
              className="mt-16"
            />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;



