/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Logs from './pages/admin/Logs';
import Users from './pages/admin/Users';
import UserAudit from './pages/admin/UserAudit';
import Attendance from './pages/user/Attendance';
import History from './pages/user/History';
import Salary from './pages/user/Salary';
import Navbar from './components/Navbar';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center font-mono animate-pulse">LOADING_ATTENDLY_...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' || user.role === 'manager' ? '/admin' : '/attendance'} />;
  }

  return <>{children}</>;
};

function AppContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      {user && <Navbar />}
      <main className={`flex-1 ${user ? 'pb-20 md:pb-0 md:pt-4' : ''}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Admin & Manager Routes */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin', 'manager']}><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/logs" element={<ProtectedRoute roles={['admin', 'manager']}><Logs /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
          <Route path="/admin/users/:userId" element={<ProtectedRoute roles={['admin', 'manager']}><UserAudit /></ProtectedRoute>} />
          
          {/* User Routes */}
          <Route path="/attendance" element={<ProtectedRoute roles={['user']}><Attendance /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute roles={['user']}><History /></ProtectedRoute>} />
          <Route path="/salary" element={<ProtectedRoute roles={['user']}><Salary /></ProtectedRoute>} />
          
          {/* Redirects */}
          <Route path="/" element={<Navigate to={user ? (user.role === 'admin' || user.role === 'manager' ? '/admin' : '/attendance') : '/login'} />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

