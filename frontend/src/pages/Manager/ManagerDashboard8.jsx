// ManagerDashboard.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiMessageSquare,
  FiGitPullRequest,
  FiBarChart2,
  FiLogOut,
  FiBell,
  FiMoon,
  FiSun,
  FiSearch,
  FiPlus,
  FiCpu,
  FiSend,
  FiAlertTriangle,
  FiMegaphone,
  FiActivity,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { AuthContext } from "../../contexts/AuthContext";
import api from "../../services/api";
import { useQuery } from "@tanstack/react-query";
import { io } from "socket.io-client";

// ------------------------------------------------------------------
// CONFIG
// ------------------------------------------------------------------
const SOCKET_URL = "http://localhost:5000";

const THEME = {
  bg: "bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-900 dark:to-black",
  card: "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-all duration-300",
  accent: "text-blue-700 dark:text-sky-400",
  nav: "bg-gradient-to-r from-slate-900 via-blue-900 to-slate-950 text-white shadow-lg",
  sidebar: "bg-slate-900 text-gray-200 border-r border-slate-800",
  button: "bg-sky-600 hover:bg-sky-700 text-white transition-all",
  mutedText: "text-gray-500 dark:text-gray-400",
  tableHover: "hover:bg-sky-50 dark:hover:bg-slate-800",
};

// ------------------------------------------------------------------
// Toast Notification
// ------------------------------------------------------------------
function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed right-6 top-6 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`px-4 py-2 rounded-2xl shadow-lg text-sm cursor-pointer ${
              t.type === "error"
                ? "bg-red-600 text-white"
                : "bg-white text-gray-900"
            }`}
            onClick={() => removeToast(t.id)}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------
// Simple Gantt (placeholder)
// ------------------------------------------------------------------
function SimpleGantt({ projects }) {
  return (
    <div className="space-y-2">
      {projects.slice(0, 5).map((p) => (
        <div key={p.id} className="p-2 bg-gray-50 rounded-md border">
          <div className="flex justify-between text-sm">
            <div className="font-medium">{p.title}</div>
            <div className="text-xs text-gray-400">{p.status}</div>
          </div>
          <div className="h-2 mt-2 w-full bg-gray-200 rounded-full overflow-hidden">
            <div
              style={{ width: `${p.progress || 30}%` }}
              className="h-full rounded-full bg-sky-500"
            />
          </div>
        </div>
      ))}
      {projects.length === 0 && (
        <div className="text-sm text-gray-400">No projects to show</div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Main Manager Dashboard
// ------------------------------------------------------------------
export default function ManagerDashboard() {
  const { logout, user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [toasts, setToasts] = useState([]);
  const socketRef = useRef(null);

  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => removeToast(id), 5000);
  };
  const removeToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  // Fetch data
  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await api.get("/manager/projects")).data,
  });
  const { data: team = [] } = useQuery({
    queryKey: ["team"],
    queryFn: async () => (await api.get("/manager/team")).data,
  });
  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/manager/notifications")).data,
  });

  // WebSocket notifications
  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.on("notification", (msg) => addToast(msg));
    return () => socketRef.current.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // ------------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------------
  return (
    <div className={`${THEME.bg} min-h-screen`}>
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* NAVBAR */}
      <nav className={`${THEME.nav} p-4 flex justify-between items-center`}>
        <h1 className="text-xl font-semibold">Manager Dashboard</h1>
        <div className="flex items-center gap-4">
          <button
            className="p-2 rounded-full hover:bg-slate-800"
            onClick={() => setDarkMode((d) => !d)}
          >
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>
          <button onClick={logout} className="flex items-center gap-1 hover:text-sky-400">
            <FiLogOut /> Logout
          </button>
        </div>
      </nav>

      {/* LAYOUT */}
      <div className="flex">
        {/* SIDEBAR */}
        <aside className={`${THEME.sidebar} w-64 min-h-screen p-4 space-y-4`}>
          {[
            { name: "Dashboard", icon: <FiHome />, key: "dashboard" },
            { name: "Projects", icon: <FiClipboard />, key: "projects" },
            { name: "Team", icon: <FiUsers />, key: "team" },
            { name: "Announcements", icon: <FiMegaphone />, key: "announcements" },
            { name: "Discussions", icon: <FiMessageSquare />, key: "discussions" },
            { name: "Reports", icon: <FiBarChart2 />, key: "reports" },
            { name: "System Monitor", icon: <FiCpu />, key: "system" },
            { name: "Notifications", icon: <FiBell />, key: "notifications" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-2 p-2 rounded-md text-sm transition-all ${
                activeTab === tab.key
                  ? "bg-sky-700 text-white"
                  : "hover:bg-sky-800 hover:text-white"
              }`}
            >
              {tab.icon} {tab.name}
            </button>
          ))}
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6 space-y-6">
          {activeTab === "dashboard" && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className={`${THEME.card} p-4`}>
                <h2 className="text-lg font-semibold mb-2">Team Overview</h2>
                <p className={THEME.mutedText}>{team.length} Active Members</p>
              </div>
              <div className={`${THEME.card} p-4`}>
                <h2 className="text-lg font-semibold mb-2">Active Projects</h2>
                <SimpleGantt projects={projects} />
              </div>
              <div className={`${THEME.card} p-4`}>
                <h2 className="text-lg font-semibold mb-2">Recent Notifications</h2>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                  {notifications.slice(0, 4).map((n) => (
                    <li key={n.id} className="border-b border-gray-200 pb-1">
                      {n.message}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "projects" && (
            <div className={`${THEME.card} p-4`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Projects</h2>
                <button className={`${THEME.button} px-3 py-1 rounded-md flex items-center gap-1`}>
                  <FiPlus /> Add Project
                </button>
              </div>
              <SimpleGantt projects={projects} />
            </div>
          )}

          {activeTab === "announcements" && (
            <div className={`${THEME.card} p-4`}>
              <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <FiMegaphone /> Announcements
              </h2>
              <p className={THEME.mutedText}>Create and review company announcements here.</p>
            </div>
          )}

          {activeTab === "discussions" && (
            <div className={`${THEME.card} p-4`}>
              <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <FiMessageSquare /> Team Discussions
              </h2>
              <p className={THEME.mutedText}>Collaborate and share insights with your team.</p>
            </div>
          )}

          {activeTab === "system" && (
            <div className={`${THEME.card} p-4`}>
              <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <FiActivity /> System Monitor
              </h2>
              <p className={THEME.mutedText}>Server and service status overview.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
