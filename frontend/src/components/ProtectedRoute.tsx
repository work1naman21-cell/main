// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

type Role = 'admin' | 'manager' | 'rep';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[]; // If omitted, any logged-in user is allowed
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userRaw = localStorage.getItem('user');

  // Not logged in
  if (!token || !userRaw) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const user = JSON.parse(userRaw) as { role?: Role };

  // Logged in but role not allowed for this route
  if (allowedRoles && (!user.role || !allowedRoles.includes(user.role))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
