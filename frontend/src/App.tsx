// src/App.tsx

import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { LeadDetailPage } from './pages/LeadDetailPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { KeywordsManagerPage } from './pages/KeywordsManagerPage';
import { AllLeadsPage } from './pages/AllLeadsPage';
import { SalesRepPage } from './pages/SalesRepPage';
import { AdminPanelPage } from './pages/AdminPanelPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/keywords-manager" element={<KeywordsManagerPage />} />
      
      {/* Protected Routes */}
      <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      
      {/* Rep Only Routes - Leads page is for sales reps only */}
      <Route 
        path="/leads" 
        element={
          <ProtectedRoute allowedRoles={['rep']}>
            <LeadsPage />
          </ProtectedRoute>
        } 
      />
      {/* Lead Detail Page - All authenticated users can view (reps can edit, managers/admins view-only) */}
      <Route 
        path="/leads/:id" 
        element={
          <ProtectedRoute>
            <LeadDetailPage />
          </ProtectedRoute>
        } 
      />
      
      {/* Manager/Admin Only Routes */}
      <Route 
        path="/all-leads" 
        element={
          <ProtectedRoute allowedRoles={['manager', 'admin']}>
            <AllLeadsPage />
          </ProtectedRoute>
        } 
      />
      
      {/* ✅ Replace old ManagerPanelPage with new SalesRepPage */}
      <Route
        path="/sales-rep"
        element={
          <ProtectedRoute allowedRoles={['manager', 'admin']}>
            <SalesRepPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Only Routes */}
      <Route
        path="/admin-panel"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPanelPage />
          </ProtectedRoute>
        }
      />

      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
