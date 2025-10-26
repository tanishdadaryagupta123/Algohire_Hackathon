import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Layout
import Dashboard from './components/layout/Dashboard';

// Pages
import DashboardPage from './pages/DashboardPage';
import WebhooksPage from './pages/WebhooksPage';
import EventsPage from './pages/EventsPage';
import LogsPage from './pages/LogsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Auth
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />}>
            <Route index element={<DashboardPage />} />
            <Route path="webhooks" element={<WebhooksPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="logs" element={<LogsPage />} />
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
