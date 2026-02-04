import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";

export default function DeveloperDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [transferRequest, setTransferRequest] = useState(null);
  const [targetTeam, setTargetTeam] = useState("");

  useEffect(() => {
    if (!user?._id) return;
    loadDashboardData();
  }, [user]);

  async function loadDashboardData() {
    try {
      const [teamRes, projectRes, taskRes, teamListRes, transferRes] = await Promise.all([
        api.get(`/teams/my-team/${user._id}`),
        api.get(`/projects?developerId=${user._id}`),
        api.get(`/tasks?assignee=${user._id}`),
        api.get(`/teams`),
        api.get(`/transfer-requests/my/${user._id}`)
      ]);

      setTeam(teamRes.data);
      setProjects(projectRes.data);
      setTasks(taskRes.data);
      setTeams(teamListRes.data);
      setTransferRequest(transferRes.data);
    } catch (err) {
      console.error("❌ Error loading developer dashboard:", err);
    }
  }

  async function handleTaskUpdate(taskId, status) {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      loadDashboardData();
    } catch (err) {
      console.error("❌ Error updating task:", err);
    }
  }

  async function handleTransferRequest() {
    if (!targetTeam) {
      alert("Please select a team");
      return;
    }
    try {
      await api.post("/transfer-requests", {
        developerId: user._id,
        fromTeam: team?._id,
        toTeam: targetTeam
      });
      alert("✅ Transfer request submitted");
      setTargetTeam("");
      loadDashboardData();
    } catch (err) {
      console.error("❌ Error submitting transfer request:", err);
      alert("Failed to request transfer");
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-green-700 text-white p-6">
        <h2 className="text-2xl font-bold mb-6">👨‍💻 Developer Panel</h2>
        <ul className="space-y-3">
          <li className="hover:bg-green-600 px-3 py-2 rounded-lg cursor-pointer">Dashboard</li>
          <li className="hover:bg-green-600 px-3 py-2 rounded-lg cursor-pointer">My Projects</li>
          <li className="hover:bg-green-600 px-3 py-2 rounded-lg cursor-pointer">My Tasks</li>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <DashboardCard title="My Team" value={team?.name || "Unassigned"} />
          <DashboardCard title="Projects" value={projects.length} />
          <DashboardCard title="Tasks" value={tasks.length} />
        </div>

        {/* My Projects */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">📂 My Projects</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Description</th>
                  <th className="py-2 px-4">Manager</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id} className="text-center border-t">
                    <td className="py-2 px-4">{p.name}</td>
                    <td className="py-2 px-4">{p.description}</td>
                    <td className="py-2 px-4">{p.manager?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* My Tasks */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">✅ My Tasks</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="py-2 px-4">Task</th>
                  <th className="py-2 px-4">Project</th>
                  <th className="py-2 px-4">Status</th>
                  <th className="py-2 px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id} className="text-center border-t">
                    <td className="py-2 px-4">{t.title}</td>
                    <td className="py-2 px-4">{t.project?.name}</td>
                    <td className="py-2 px-4">{t.status}</td>
                    <td className="py-2 px-4 space-x-2">
                      <button
                        onClick={() => handleTaskUpdate(t._id, "in-progress")}
                        className="bg-yellow-500 px-3 py-1 rounded text-white hover:bg-yellow-600"
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => handleTaskUpdate(t._id, "completed")}
                        className="bg-green-500 px-3 py-1 rounded text-white hover:bg-green-600"
                      >
                        Complete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Transfer Request */}
        <section>
          <h2 className="text-xl font-semibold mb-4">🔄 Transfer Request</h2>
          {transferRequest ? (
            <div className="bg-white p-6 rounded-lg shadow">
              <p>
                <b>Status:</b> {transferRequest.status}
              </p>
              <p>
                <b>To Team:</b> {transferRequest.toTeam?.name}
              </p>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow flex gap-4 items-center">
              <select
                value={targetTeam}
                onChange={(e) => setTargetTeam(e.target.value)}
                className="border rounded-lg px-4 py-2 w-full md:w-1/3"
              >
                <option value="">Select Target Team</option>
                {teams
                  .filter((t) => t._id !== team?._id)
                  .map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
              </select>
              <button
                onClick={handleTransferRequest}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
              >
                Request Transfer
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-green-600">{value}</p>
    </div>
  );
}
