import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

// Layout
import Layout from './components/layout/Layout';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Rooms from './pages/Rooms';
import Allocations from './pages/Allocations';
import Fees from './pages/Fees';
import Complaints from './pages/Complaints';
import Notices from './pages/Notices';
import StudentPortal from './pages/StudentPortal';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
          color: 'var(--text-muted)',
          fontSize: '1.1rem',
          fontWeight: 600,
        }}
      >
        Initializing HostelHub Portal...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If student attempts to view admin dashboard, redirect to student portal
    if (role === 'student') {
      return <Navigate to="/portal" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

// Smart Root Route: Entrata-style public website when logged out, Operations Console when logged in
const RootRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b1221',
          color: '#ffffff',
          fontSize: '1.05rem',
          fontWeight: 700,
        }}
      >
        Loading HostelHub Platform...
      </div>
    );
  }
  return isAuthenticated ? <Layout /> : <LandingPage />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Entrata-Style Website & Auth Routes */}
      <Route path="/home" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Root & Protected Master Layout Routes */}
      <Route path="/" element={<RootRoute />}>
        <Route index element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />
        <Route path="students" element={<ProtectedRoute allowedRoles={['admin']}><Students /></ProtectedRoute>} />
        <Route path="rooms" element={<ProtectedRoute><Rooms /></ProtectedRoute>} />
        <Route path="allocations" element={<ProtectedRoute allowedRoles={['admin']}><Allocations /></ProtectedRoute>} />
        <Route path="fees" element={<ProtectedRoute><Fees /></ProtectedRoute>} />
        <Route path="complaints" element={<ProtectedRoute><Complaints /></ProtectedRoute>} />
        <Route path="notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />
        <Route path="portal" element={<ProtectedRoute><StudentPortal /></ProtectedRoute>} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
