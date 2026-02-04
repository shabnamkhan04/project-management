import React, { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";

import AdminDashboard from "./admin/AdminDashboard";
import DeveloperDashboard from "./developer/DeveloperDashboard";
import ManagerDashboard from "./manager/ManagerDashboard";

export default function RoleBasedDashboard() {
  const { user } = useContext(AuthContext);

  if (!user) return <Navigate to="/login" />;

  switch (user.role) {
    case "admin":
      return <AdminDashboard />;
    case "manager":
      return <ManagerDashboard />;
    case "developer":
      return <DeveloperDashboard />;
    default:
      return <Navigate to="/login" />;
  }
}
