// frontend/src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import {
  FiHome,
  FiUsers,
  FiGitPullRequest,
  FiUser,
  FiUserCheck,
  FiBarChart2,
  FiFileText,
  FiLogOut,
  FiCheckCircle,
} from "react-icons/fi";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);
  const [newTeam, setNewTeam] = useState({ name: "", managerId: "", memberIds: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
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

  const roleData = [
    { name: "Managers", value: users.filter((u) => u.role === "manager").length },
    { name: "Developers", value: users.filter((u) => u.role === "developer").length },
  ];
  const COLORS = ["#4F46E5", "#10B981"];

  // ✅ Approve transfer
  async function approveTransfer(id) {
    try {
      const res = await api.put(`/transfer-requests/${id}/approve`);
      alert("✅ Transfer Approved & Email Sent!");
      setTransferRequests((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: "approved", approvedAt: new Date().toISOString() } : r))
      );
    } catch (err) {
      console.error("❌ Error approving transfer:", err);
      alert("Failed to approve transfer");
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-8 text-center">🧑‍💼 Admin Panel</h2>
        <nav className="flex-1 space-y-2">
          {[
            { key: "dashboard", label: "Dashboard", icon: <FiHome /> },
            { key: "teams", label: "Teams", icon: <FiUsers /> },
            { key: "developers", label: "Developers", icon: <FiUser /> },
            { key: "managers", label: "Managers", icon: <FiUserCheck /> },
            { key: "transfers", label: "Transfers", icon: <FiGitPullRequest /> },
            { key: "reports", label: "Reports", icon: <FiFileText /> },
          ].map((item) => (
            <div
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
                activeTab === item.key ? "bg-gray-700" : "hover:bg-gray-800"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="mt-6 border-t border-gray-700 pt-4 text-sm">
          <p>
            Logged in as: <b>{user?.name}</b>
          </p>
          <button
            onClick={handleLogout}
            className="mt-3 flex items-center gap-2 justify-center bg-red-500 w-full py-2 rounded-lg hover:bg-red-600"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Welcome, {user?.name} 👋</h1>
          <Notifications />
        </header>

        {loading ? (
          <div className="text-center text-gray-600 mt-20">Loading...</div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <>
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                  <DashboardCard title="Total Users" value={users.length} />
                  <DashboardCard title="Managers" value={users.filter((u) => u.role === "manager").length} />
                  <DashboardCard title="Developers" value={users.filter((u) => u.role === "developer").length} />
                  <DashboardCard title="Projects" value={projects.length} />
                  <DashboardCard title="Total Transfers" value={transferRequests.length} />
                </div>

                {/* Charts */}
                <div className="bg-white p-6 rounded-lg shadow w-full md:w-1/2">
                  <h3 className="text-lg font-semibold mb-4">👥 Role Distribution</h3>
                  <PieChart width={300} height={250}>
                    <Pie dataKey="value" data={roleData} cx="50%" cy="50%" outerRadius={80}>
                      {roleData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </div>
              </>
            )}

            {activeTab === "teams" && (
              <TeamsTab
                newTeam={newTeam}
                setNewTeam={setNewTeam}
                users={users}
                teams={teams}
                handleCreateTeam={handleCreateTeam}
              />
            )}

            {activeTab === "developers" && <DevelopersTab users={users} teams={teams} />}

            {activeTab === "managers" && <ManagersTab users={users} teams={teams} />}

            {activeTab === "transfers" && (
              <TransfersTab transferRequests={transferRequests} onApprove={approveTransfer} />
            )}

            {activeTab === "reports" && <ReportsTab transferRequests={transferRequests} />}
          </>
        )}
      </main>
    </div>
  );
}

/* === Components === */

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

function TeamsTab({ newTeam, setNewTeam, users, teams, handleCreateTeam }) {
  // ... same as before ...
  return (
    <>
      {/* unchanged */}
      {/* Keep your previous TeamsTab code */}
    </>
  );
}

function DevelopersTab({ users, teams }) {
  // ... unchanged ...
  return (
    <>
      {/* Keep your previous DevelopersTab code */}
    </>
  );
}

function ManagersTab({ users, teams }) {
  // ... unchanged ...
  return (
    <>
      {/* Keep your previous ManagersTab code */}
    </>
  );
}

function TransfersTab({ transferRequests, onApprove }) {
  return (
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
              <th className="py-2 px-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {transferRequests.map((r) => (
              <tr key={r._id} className="border-t text-center">
                <td className="py-2 px-4">{r.developer?.name}</td>
                <td className="py-2 px-4">{r.fromTeam?.name}</td>
                <td className="py-2 px-4">{r.toTeam?.name}</td>
                <td className="py-2 px-4 capitalize">{r.status}</td>
                <td className="py-2 px-4">
                  {r.status === "pending" ? (
                    <button
                      onClick={() => onApprove(r._id)}
                      className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 flex items-center gap-2 mx-auto"
                    >
                      <FiCheckCircle /> Approve
                    </button>
                  ) : (
                    <span className="text-green-600 font-semibold">Approved</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ReportsTab({ transferRequests }) {
  const approved = transferRequests.filter((t) => t.status === "approved");
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">🧾 Approved Transfers Report</h2>
      <p className="mb-4 text-gray-600">Total Approved Transfers: <b>{approved.length}</b></p>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-2 px-4">Developer</th>
              <th className="py-2 px-4">From Team</th>
              <th className="py-2 px-4">To Team</th>
              <th className="py-2 px-4">Approved At</th>
            </tr>
          </thead>
          <tbody>
            {approved.map((r) => (
              <tr key={r._id} className="border-t text-center">
                <td className="py-2 px-4">{r.developer?.name}</td>
                <td className="py-2 px-4">{r.fromTeam?.name}</td>
                <td className="py-2 px-4">{r.toTeam?.name}</td>
                <td className="py-2 px-4">
                  {r.approvedAt ? new Date(r.approvedAt).toLocaleString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
