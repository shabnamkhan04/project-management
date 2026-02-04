import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";

export default function ManagerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);

  useEffect(() => {
    if (!user?._id) return;
    loadDashboardData();
  }, [user]);

  async function loadDashboardData() {
    try {
      // 🧠 Fetch team + members + transfers + projects
      const [teamRes, membersRes, transferRes, projectRes] = await Promise.all([
        api.get(`/teams/my-team/${user._id}`),
        api.get(`/users?teamManager=${user._id}`), // assuming managerId stored in user
        api.get(`/transfer-requests?managerId=${user._id}`),
        api.get(`/projects?teamManager=${user._id}`)
      ]);

      setTeam(teamRes.data);
      setTeamMembers(membersRes.data);
      setTransferRequests(transferRes.data);
      setProjects(projectRes.data);
    } catch (err) {
      console.error("💥 Error loading manager dashboard:", err);
    }
  }

  async function handleTransferAction(id, status) {
    try {
      await api.put(`/transfer-requests/${id}`, { status });
      alert(`✅ Transfer ${status}`);
      loadDashboardData();
    } catch (err) {
      console.error("💥 Error updating transfer:", err);
      alert("Failed to update transfer status");
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-700 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">📋 Manager Panel</h2>
        <ul className="space-y-3">
          <li className="hover:bg-blue-600 px-3 py-2 rounded-lg cursor-pointer">Dashboard</li>
          <li className="hover:bg-blue-600 px-3 py-2 rounded-lg cursor-pointer">Team Members</li>
          <li className="hover:bg-blue-600 px-3 py-2 rounded-lg cursor-pointer">Transfer Requests</li>
        </ul>
        <div className="mt-8 text-sm">
          <p>Logged in as: <b>{user?.name}</b></p>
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

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardCard title="My Team" value={team?.name || "Not Assigned"} />
          <DashboardCard title="Team Members" value={teamMembers.length} />
          <DashboardCard title="Active Projects" value={projects.length} />
        </div>

        {/* Team Members */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Team Members</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Email</th>
                  <th className="py-2 px-4">Role</th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((m) => (
                  <tr key={m._id} className="border-t text-center">
                    <td className="py-2 px-4">{m.name}</td>
                    <td className="py-2 px-4">{m.email}</td>
                    <td className="py-2 px-4">{m.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Transfer Requests */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Pending Transfer Requests</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-2 px-4">Developer</th>
                  <th className="py-2 px-4">From</th>
                  <th className="py-2 px-4">To</th>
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
                    <td className="py-2 px-4">{r.status}</td>
                    <td className="py-2 px-4 space-x-2">
                      {r.status === "pending" ? (
                        <>
                          <button
                            onClick={() => handleTransferAction(r._id, "approved")}
                            className="bg-green-500 px-3 py-1 rounded text-white hover:bg-green-600"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleTransferAction(r._id, "rejected")}
                            className="bg-red-500 px-3 py-1 rounded text-white hover:bg-red-600"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-gray-500">{r.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-blue-600">{value}</p>
    </div>
  );
}
