import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// 🧠 Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Unauthorized from "./pages/Unauthorized";

// 🧑‍💻 Dashboards
import AdminDashboard from "./pages/Admin/AdminDashboard";
import TeamsPage from "./pages/Admin/TeamsPage";
import ProjectsPage from "./pages/Admin/ProjectsPage";
import TransferRequestsPage from "./pages/Admin/TransferRequestsPage";
import ManagerDashboard from "./pages/Manager/ManagerDashboard"; // ✅ Updated import
import DeveloperDashboard from "./pages/Developer/DeveloperDashboard";

// 🧠 Create a Query Client
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* 🌐 Default Route */}
            <Route path="/" element={<Navigate to="/login" />} />

            {/* 🔓 Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* 🔐 Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/teams"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <TeamsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/projects"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/transfers"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <TransferRequestsPage />
                </ProtectedRoute>
              }
            />

            {/* 🔐 Manager Route (✅ Updated for multipage sidebar) */}
            <Route
              path="/manager/dashboard/*"
              element={
                <ProtectedRoute allowedRoles={["manager"]}>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />

            {/* 🔐 Developer Route */}
            <Route
              path="/developer/dashboard"
              element={
                <ProtectedRoute allowedRoles={["developer"]}>
                  <DeveloperDashboard />
                </ProtectedRoute>
              }
            />

            {/* 🚫 Catch-All */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>

      {/* 🧰 React Query Devtools (optional) */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
