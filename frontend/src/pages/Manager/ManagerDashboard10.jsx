import React, { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiMessageSquare,
  FiLogOut,
} from "react-icons/fi";

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444"];

export default function ManagerDashboard() {
  const { user, logout } = useContext(AuthContext);

  const projectData = [
    { name: "Completed", value: 25 },
    { name: "In Progress", value: 10 },
    { name: "Pending", value: 5 },
    { name: "Delayed", value: 3 },
  ];

  const teamPerformance = [
    { name: "Team A", tasks: 40 },
    { name: "Team B", tasks: 30 },
    { name: "Team C", tasks: 20 },
  ];

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 text-white flex flex-col justify-between shadow-lg">
        <div>
          <div className="p-4 text-2xl font-semibold border-b border-indigo-500">
            Manager Panel
          </div>
          <nav className="flex flex-col mt-4">
            <a
              href="#dashboard"
              className="flex items-center px-5 py-3 hover:bg-indigo-600"
            >
              <FiHome className="mr-3" /> Dashboard
            </a>
            <a
              href="#projects"
              className="flex items-center px-5 py-3 hover:bg-indigo-600"
            >
              <FiClipboard className="mr-3" /> Projects
            </a>
            <a
              href="#team"
              className="flex items-center px-5 py-3 hover:bg-indigo-600"
            >
              <FiUsers className="mr-3" /> Team
            </a>
            <a
              href="#messages"
              className="flex items-center px-5 py-3 hover:bg-indigo-600"
            >
              <FiMessageSquare className="mr-3" /> Messages
            </a>
          </nav>
        </div>

        <button
          onClick={logout}
          className="flex items-center justify-center p-4 text-white bg-indigo-800 hover:bg-indigo-900"
        >
          <FiLogOut className="mr-2" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-semibold text-indigo-700">
            Welcome, {user?.name || "Manager"}
          </h1>
          <div className="bg-white px-4 py-2 rounded shadow text-gray-600">
            Logged in as <b>{user?.id}</b>
          </div>
        </header>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-indigo-500 text-white p-5 rounded-xl shadow">
            <h3 className="text-lg">Total Projects</h3>
            <p className="text-3xl font-bold mt-2">43</p>
          </div>
          <div className="bg-green-500 text-white p-5 rounded-xl shadow">
            <h3 className="text-lg">Completed</h3>
            <p className="text-3xl font-bold mt-2">25</p>
          </div>
          <div className="bg-yellow-500 text-white p-5 rounded-xl shadow">
            <h3 className="text-lg">In Progress</h3>
            <p className="text-3xl font-bold mt-2">10</p>
          </div>
          <div className="bg-red-500 text-white p-5 rounded-xl shadow">
            <h3 className="text-lg">Delayed</h3>
            <p className="text-3xl font-bold mt-2">3</p>
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Project Status */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">
              Project Status Overview
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={projectData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="value"
                >
                  {projectData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Team Performance */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-700">
              Team Performance
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={teamPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="tasks" fill="#6366F1" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}
