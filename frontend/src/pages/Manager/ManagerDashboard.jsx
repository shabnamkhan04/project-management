import React, { useContext } from "react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import {
  FiHome,
  FiClipboard,
  FiUsers,
  FiMessageSquare,
  FiBarChart2,
  FiGitPullRequest,
  FiDatabase,
  FiLogOut,
} from "react-icons/fi";

import DashboardHome from "./DashboardHome";
import ProjectsPage from "./ProjectsPage";
import TeamPage from "./TeamPage";
import MessagesPage from "./MessagesPage";
import ReportsPage from "./ReportsPage";
import TransferRequestsPage from "./TransferRequestsPage";
import ADLSFilesPage from "./ADLSFilesPage"; // ✅ Added

export default function ManagerDashboard() {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" />;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", icon: <FiHome />, path: "/manager/dashboard" },
    { name: "Projects", icon: <FiClipboard />, path: "/manager/dashboard/projects" },
    { name: "Team", icon: <FiUsers />, path: "/manager/dashboard/team" },
    { name: "Messages", icon: <FiMessageSquare />, path: "/manager/dashboard/messages" },
    { name: "Reports", icon: <FiBarChart2 />, path: "/manager/dashboard/reports" },
    { name: "Transfer Requests", icon: <FiGitPullRequest />, path: "/manager/dashboard/transfers" },
    { name: "ADLS Files", icon: <FiDatabase />, path: "/manager/dashboard/adls-files" }, // ✅ New Page
  ];

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 text-white flex flex-col justify-between shadow-lg">
        <div>
          <div className="p-5 text-2xl font-semibold border-b border-indigo-500">
            IT Manager
          </div>
          <nav className="flex flex-col mt-4">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-5 py-3 transition ${
                  location.pathname === item.path
                    ? "bg-indigo-600 font-semibold"
                    : "hover:bg-indigo-600"
                }`}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center p-4 bg-indigo-800 hover:bg-indigo-900 transition"
        >
          <FiLogOut className="mr-2" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-semibold text-indigo-700">
            Welcome, {user?.name || "Manager"}
          </h1>
        </header>

        {/* Nested Routes */}
        <Routes>
          <Route index element={<DashboardHome />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="transfers" element={<TransferRequestsPage />} />
          <Route path="adls-files" element={<ADLSFilesPage />} /> {/* ✅ Added route */}
        </Routes>
      </main>
    </div>
  );
}
