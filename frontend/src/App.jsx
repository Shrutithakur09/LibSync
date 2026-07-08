import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentSeats from './pages/student/StudentSeats';
import StudentBooks from './pages/student/StudentBooks';
import StudentReservations from './pages/student/StudentReservations';
import StudentFines from './pages/student/StudentFines';
import StudentHistory from './pages/student/StudentHistory';
import StudentProfile from './pages/student/StudentProfile';
import AdminBooks from './pages/admin/AdminBooks';
import AdminSeats from './pages/admin/AdminSeats';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReservations from './pages/admin/AdminReservations';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import NotFoundPage from './pages/NotFoundPage';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AdminProfile from './pages/admin/AdminProfile';
import AdminFines from './pages/admin/AdminFines';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
};

function App() {
  const [theme, setTheme] = useState('light');
  const themeClass = useMemo(() => (theme === 'dark' ? 'dark' : ''), [theme]);

  return (
    <div className={themeClass}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/seats"
              element={
                <ProtectedRoute role="student">
                  <StudentSeats />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/books"
              element={
                <ProtectedRoute role="student">
                  <StudentBooks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/reservations"
              element={
                <ProtectedRoute role="student">
                  <StudentReservations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/fines"
              element={
                <ProtectedRoute role="student">
                  <StudentFines />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/history"
              element={
                <ProtectedRoute role="student">
                  <StudentHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute role="student">
                  <StudentProfile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/books"
              element={
                <ProtectedRoute role="admin">
                  <AdminBooks />
                </ProtectedRoute>
              }
            />
            <Route
  path="/admin/profile"
  element={
    <ProtectedRoute role="admin">
      <AdminProfile />
    </ProtectedRoute>
  }
/>
            <Route
              path="/admin/seats"
              element={
                <ProtectedRoute role="admin">
                  <AdminSeats />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reservations"
              element={
                <ProtectedRoute role="admin">
                  <AdminReservations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute role="admin">
                  <AdminAnalytics />
                </ProtectedRoute>
              }
            />
            <Route
  path="/admin/fines"
  element={
    <ProtectedRoute role="admin">
      <AdminFines />
    </ProtectedRoute>
  }
/>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
