import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, role, allowedRoles }) {
  const { user } = useContext(AuthContext);

  // 🔒 Not logged in → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 🎯 Single role check
  if (role && user.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 🎯 Multiple roles check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ Access granted
  return children;
}
