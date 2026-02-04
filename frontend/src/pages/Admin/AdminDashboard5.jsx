import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | teams | transfers | developers | managers
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);
  const [newTeam, setNewTeam] = useState({ name: "", managerId: "", memberIds: [] });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [teamRes, userRes, projRes, transferRes] = await Promise.all([
        api.get("/teams"),
        api.get("/users"),
        api.get("/projects"),
        api.get("/transfer-requests"),
      ]);
      setTeams(teamRes.data);
      setUsers(userRes.data);
      setProjects(projRes.data);
      setTransferRequests(transferRes.data);
    } catch (err) {
      console.error("❌ Error loading admin dashboard:", err);
    }
  }

  async function handleCreateTeam() {
    if (!newTeam.name || !newTeam.managerId) {
      alert("Please provide team name and assign a manager.");
      return;
    }
    try {
      await api.post("/teams", newTeam);
      alert("✅ Team created!");
      setNewTeam({ name: "", managerId: "", memberIds: [] });
      loadData();
    } catch (err) {
      console.error("❌ Error creating team:", err);
      alert("Failed to create team");
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const dashboardStats = [
    {
      name: "Total",
      Teams: teams.length,
      Developers: users.filter((u) => u.role === "developer").length,
      Managers: users.filter((u) => u.role === "manager").length,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">🧑‍💼 Admin Panel</h2>
        <ul className="space-y-3">
          {["dashboard", "teams", "developers", "managers", "transfers"].map((tab) => (
            <li
              key={tab}
              className={`px-3 py-2 rounded-lg cursor-pointer ${
                activeTab === tab ? "bg-gray-700" : "hover:bg-gray-700"
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </li>
          ))}
        </ul>
        <div className="mt-8 text-sm">
          <p>
            Logged in as: <b>{user?.name}</b>
          </p>
          <button
            onClick={handleLogout}
            className="mt-3 bg-red-500 w-full py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Welcome, {user?.name} 👋</h1>
          <Notifications />
        </header>

        {/* 📊 Dashboard */}
        {activeTab === "dashboard" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <DashboardCard title="Total Users" value={users.length} />
              <DashboardCard
                title="Managers"
                value={users.filter((u) => u.role === "manager").length}
              />
              <DashboardCard
                title="Developers"
                value={users.filter((u) => u.role === "developer").length}
              />
              <DashboardCard title="Projects" value={projects.length} />
            </div>

            {/* 📊 Chart */}
            <div className="bg-white p-6 rounded-lg shadow w-full h-96">
              <h2 className="text-xl font-semibold mb-4">📈 Team Overview</h2>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Teams" fill="#8884d8" />
                  <Bar dataKey="Developers" fill="#82ca9d" />
                  <Bar dataKey="Managers" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* 🧑‍🤝‍🧑 Teams */}
        {activeTab === "teams" && (
          <>
            {/* Create Team */}
            <section className="mb-10">
              <h2 className="text-xl font-semibold mb-4">➕ Create New Team</h2>
              <div className="bg-white p-6 rounded-lg shadow flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Team Name"
                  value={newTeam.name}
                  onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                  className="border rounded-lg px-4 py-2"
                />
                <select
                  value={newTeam.managerId}
                  onChange={(e) => setNewTeam({ ...newTeam, managerId: e.target.value })}
                  className="border rounded-lg px-4 py-2"
                >
                  <option value="">Select Manager</option>
                  {users
                    .filter((u) => u.role === "manager")
                    .map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                </select>
                <div>
                  <label className="font-semibold">Select Developers:</label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {users
                      .filter((u) => u.role === "developer")
                      .map((d) => (
                        <label key={d._id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            value={d._id}
                            checked={newTeam.memberIds.includes(d._id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setNewTeam((prev) => ({
                                ...prev,
                                memberIds: checked
                                  ? [...prev.memberIds, d._id]
                                  : prev.memberIds.filter((id) => id !== d._id),
                              }));
                            }}
                          />
                          {d.name}
                        </label>
                      ))}
                  </div>
                </div>
                <button
                  onClick={handleCreateTeam}
                  className="bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
                >
                  Create Team
                </button>
              </div>
            </section>

            {/* Teams List */}
            <section>
              <h2 className="text-xl font-semibold mb-4">🏢 All Teams</h2>
              <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800 text-white">
                    <tr>
                      <th className="py-2 px-4">Name</th>
                      <th className="py-2 px-4">Manager</th>
                      <th className="py-2 px-4">Members</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((t) => (
                      <tr key={t._id} className="text-center border-t">
                        <td className="py-2 px-4">{t.name}</td>
                        <td className="py-2 px-4">{t.manager?.name || "—"}</td>
                        <td className="py-2 px-4">{t.members?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* 🧑‍💻 Developers */}
        {activeTab === "developers" && (
          <section>
            <h2 className="text-xl font-semibold mb-4">🧑‍💻 Developers List</h2>
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 text-white">
                  <tr>
                    <th className="py-2 px-4">ID</th>
                    <th className="py-2 px-4">Name</th>
                    <th className="py-2 px-4">Team</th>
                    <th className="py-2 px-4">Manager</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter((u) => u.role === "developer")
                    .map((dev) => {
                      const team = teams.find((t) =>
                        t.members?.some((m) => m._id === dev._id)
                      );
                      return (
                        <tr key={dev._id} className="text-center border-t">
                          <td className="py-2 px-4">{dev._id}</td>
                          <td className="py-2 px-4">{dev.name}</td>
                          <td className="py-2 px-4">{team?.name || "—"}</td>
                          <td className="py-2 px-4">{team?.manager?.name || "—"}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 👨‍💼 Managers */}
        {activeTab === "managers" && (
          <section>
            <h2 className="text-xl font-semibold mb-4">👨‍💼 Managers List</h2>
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 text-white">
                  <tr>
                    <th className="py-2 px-4">ID</th>
                    <th className="py-2 px-4">Name</th>
                    <th className="py-2 px-4">Team</th>
                    <th className="py-2 px-4">Developers</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter((u) => u.role === "manager")
                    .map((mgr) => {
                      const team = teams.find((t) => t.manager?._id === mgr._id);
                      return (
                        <tr key={mgr._id} className="text-center border-t">
                          <td className="py-2 px-4">{mgr._id}</td>
                          <td className="py-2 px-4">{mgr.name}</td>
                          <td className="py-2 px-4">{team?.name || "—"}</td>
                          <td className="py-2 px-4">
                            {team?.members?.map((m) => m.name).join(", ") || "—"}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 🔄 Transfers */}
        {activeTab === "transfers" && (
          <section>
            <h2 className="text-xl font-semibold mb-4">🔄 Transfer Requests</h2>
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 text-white">
                  <tr>
                    <th className="py-2 px-4">Developer</th>
                    <th className="py-2 px-4">From Team</th>
                    <th className="py-2 px-4">To Team</th>
                    <th className="py-2 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transferRequests.map((r) => (
                    <tr key={r._id} className="border-t text-center">
                      <td className="py-2 px-4">{r.developer?.name}</td>
                      <td className="py-2 px-4">{r.fromTeam?.name}</td>
                      <td className="py-2 px-4">{r.toTeam?.name}</td>
                      <td className="py-2 px-4">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
