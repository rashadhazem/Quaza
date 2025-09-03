import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from './contexts/AuthContext';

// Layout Components
import Layout from './components/Layout/Layout';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Protected Pages - Student
import StudentDashboard from './pages/Student/Dashboard';
import QuestionList from './pages/Student/QuestionList';
import QuestionDetail from './pages/Student/QuestionDetail';
import StudentProfile from './pages/Student/Profile';
import StudentProgress from './pages/Student/Progress';
import Leaderboard from './pages/Student/Leaderboard';
import Certificate from './pages/Student/Certificate';

// Protected Pages - Admin
import AdminDashboard from './pages/Admin/Dashboard';
import AdminQuestions from './pages/Admin/Questions';
import AdminStudents from './pages/Admin/Students';
import AdminAnalytics from './pages/Admin/Analytics';
import CreateQuestion from './pages/Admin/CreateQuestion';
import EditQuestion from './pages/Admin/EditQuestion';

// Components
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';
import ErrorBoundary from './components/UI/ErrorBoundary';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ErrorBoundary>
      <Helmet>
        <title>QUAZA - Coding Excellence Platform</title>
        <meta name="description" content="Master programming with interactive coding challenges and earn certificates on QUAZA" />
      </Helmet>

      <div className="App">
        <Navbar />
        
        <main className="min-h-screen">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

            {/* Protected Student Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <StudentDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/questions" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <QuestionList />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/questions/:id" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <QuestionDetail />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <StudentProfile />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/progress" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <StudentProgress />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/leaderboard" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <Leaderboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/certificate" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <Certificate />
                </Layout>
              </ProtectedRoute>
            } />

            {/* Protected Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin/questions" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminQuestions />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin/questions/create" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <CreateQuestion />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin/questions/:id/edit" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <EditQuestion />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin/students" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminStudents />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin/analytics" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminAnalytics />
                </Layout>
              </ProtectedRoute>
            } />

            {/* 404 Route */}
            <Route path="*" element={
              <Layout>
                <div className="flex items-center justify-center min-h-screen">
                  <div className="text-center">
                    <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
                    <h2 className="text-2xl font-semibold text-gray-600 mb-4">Page Not Found</h2>
                    <p className="text-gray-500 mb-8">The page you're looking for doesn't exist.</p>
                    <a href="/" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Go Home
                    </a>
                  </div>
                </div>
              </Layout>
            } />
          </Routes>
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App; 