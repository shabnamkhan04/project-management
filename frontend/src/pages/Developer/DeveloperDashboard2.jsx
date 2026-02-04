// ✅ frontend/src/pages/Developer/DeveloperDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import {
  FiHome,
  FiCheckCircle,
  FiMessageSquare,
  FiGitPullRequest,
  FiBarChart2,
  FiLogOut,
} from "react-icons/fi";

export default function DeveloperDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [communications, setCommunications] = useState([]);
  const [kpis, setKPIs] = useState([]);
  const [teams, setTeams] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);

  const [newRequest, setNewRequest] = useState({
    teamId: "",
    managerId: "",
    reason: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [taskRes, commRes, kpiRes, teamRes, transferRes] = await Promise.all([
        api.get(`/tasks/user/${user._id}`),
        api.get(`/communications/user/${user._id}`),
        api.get(`/kpis/user/${user._id}`),
        api.get(`/teams`),
        api.get(`/transfer-requests/user/${user._id}`),
      ]);
      setTasks(taskRes.data);
      setCommunications(commRes.data);
      setKPIs(kpiRes.data);
      setTeams(teamRes.data);
      setTransferRequests(transferRes.data);
    } catch (err) {
      console.error("❌ Error loading developer data:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const submitTransferRequest = async () => {
    if (!newRequest.teamId || !newRequest.managerId || !newRequest.reason) {
      alert("⚠️ Please fill all fields!");
      return;
    }
    try {
      await api.post("/transfer-requests", {
        userId: user._id,
        ...newRequest,
      });
      alert("✅ Transfer Request Sent!");
      setNewRequest({ teamId: "", managerId: "", reason: "" });
      loadData();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to send request");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-neutral-800 text-white p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-8 text-center">👨‍💻 Developer</h2>
        <nav className="flex-1 space-y-2">
          {[
            { key: "dashboard", label: "Dashboard", icon: <FiHome /> },
            { key: "tasks", label: "My Tasks", icon: <FiCheckCircle /> },
            { key: "communications", label: "Communications", icon: <FiMessageSquare /> },
            { key: "transfer", label: "Transfer Request", icon: <FiGitPullRequest /> },
            { key: "kpis", label: "My KPIs", icon: <FiBarChart2 /> },
          ].map((item) => (
            <div
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
                activeTab === item.key ? "bg-indigo-700" : "hover:bg-indigo-800"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        <div className="mt-6 border-t border-indigo-700 pt-4 text-sm">
          <p>Logged in as: <b>{user?.name}</b></p>
          <button
            onClick={handleLogout}
            className="mt-3 flex items-center gap-2 justify-center bg-red-500 w-full py-2 rounded-lg hover:bg-red-600"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DashboardCard title="Assigned Tasks" value={tasks.length} />
                <DashboardCard title="Messages" value={communications.length} />
                <DashboardCard title="Transfer Requests" value={transferRequests.length} />
              </div>
            )}

            {activeTab === "tasks" && <TasksTab tasks={tasks} />}

            {activeTab === "communications" && <CommunicationsTab communications={communications} />}

            {activeTab === "kpis" && <KPIsTab kpis={kpis} />}

            {activeTab === "transfer" && (
              <TransferRequestTab
                newRequest={newRequest}
                setNewRequest={setNewRequest}
                submitTransferRequest={submitTransferRequest}
                transferRequests={transferRequests}
                teams={teams}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

/* 📋 TasksTab */
function TasksTab({ tasks }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">📝 My Tasks</h2>
      <div className="bg-white rounded-lg shadow p-6">
        {tasks.length === 0 ? (
          <p className="text-gray-500">No tasks assigned yet.</p>
        ) : (
          <ul className="divide-y">
            {tasks.map((t) => (
              <li key={t._id} className="py-3">
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-gray-600">{t.status}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* 💬 Communications */
function CommunicationsTab({ communications }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">💬 Communications</h2>
      <div className="bg-white rounded-lg shadow p-6">
        {communications.length === 0 ? (
          <p className="text-gray-500">No communications yet.</p>
        ) : (
          <ul className="divide-y">
            {communications.map((c) => (
              <li key={c._id} className="py-3">
                <p className="font-medium">{c.subject}</p>
                <p className="text-sm text-gray-600">{c.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* 📊 KPIs */
function KPIsTab({ kpis }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">📊 My KPIs</h2>
      <div className="bg-white rounded-lg shadow p-6">
        {kpis.length === 0 ? (
          <p className="text-gray-500">No KPIs available.</p>
        ) : (
          <ul className="divide-y">
            {kpis.map((k) => (
              <li key={k._id} className="py-3 flex justify-between">
                <span>{k.metric}</span>
                <span className="font-bold">{k.value}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* 🔄 Transfer Request */
function TransferRequestTab({ newRequest, setNewRequest, submitTransferRequest, transferRequests, teams }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">🔄 Request Transfer</h2>
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-600 mb-2">Select Team</label>
            <select
              value={newRequest.teamId}
              onChange={(e) => setNewRequest({ ...newRequest, teamId: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            >
              <option value="">-- Select Team --</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-600 mb-2">Select Manager</label>
            <select
              value={newRequest.managerId}
              onChange={(e) => setNewRequest({ ...newRequest, managerId: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            >
              <option value="">-- Select Manager --</option>
              {teams.map(
                (t) =>
                  t.manager && (
                    <option key={t.manager._id} value={t.manager._id}>
                      {t.manager.name}
                    </option>
                  )
              )}
            </select>
          </div>
        </div>
        <label className="block text-gray-600 mb-2">Reason</label>
        <textarea
          rows="4"
          value={newRequest.reason}
          onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-4"
          placeholder="Explain your reason..."
        />
        <button
          onClick={submitTransferRequest}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          ✉️ Submit Request
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">📋 My Requests</h3>
        {transferRequests.length === 0 ? (
          <p className="text-gray-500">No requests yet.</p>
        ) : (
          <table className="w-full text-sm text-center border">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-2 px-4 border">Team</th>
                <th className="py-2 px-4 border">Manager</th>
                <th className="py-2 px-4 border">Reason</th>
                <th className="py-2 px-4 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {transferRequests.map((r) => (
                <tr key={r._id} className="border hover:bg-gray-50">
                  <td className="py-2 px-4 border">{r.team?.name || "—"}</td>
                  <td className="py-2 px-4 border">{r.manager?.name || "—"}</td>
                  <td className="py-2 px-4 border text-left">{r.reason}</td>
                  <td
                    className={`py-2 px-4 border font-semibold ${
                      r.status === "approved"
                        ? "text-green-600"
                        : r.status === "rejected"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {r.status || "Pending"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
