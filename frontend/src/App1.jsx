import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';

import AdminDashboard from './pages/Admin/AdminDashboard';
import ManagerDashboard from './pages/Manager/ManagerDashboard';
import DeveloperLogin from './pages/Developer/DeveloperLogin';
import DeveloperDashboard from './pages/Developer/DeveloperDashboard';

export default function App(){
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard/></ProtectedRoute>} />
          <Route path="/manager" element={<ProtectedRoute role="manager"><ManagerDashboard/></ProtectedRoute>} />
          <Route path="/developer/login" element={<DeveloperLogin />} />
          <Route path="/developer" element={<ProtectedRoute role="developer"><DeveloperDashboard/></ProtectedRoute>} />
          <Route path="/" element={<Login/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
