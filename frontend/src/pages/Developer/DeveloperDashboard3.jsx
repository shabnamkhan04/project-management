// ✅ frontend/src/pages/Developer/DeveloperDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  FiHome,
  FiCheckCircle,
  FiMessageSquare,
  FiGitPullRequest,
  FiBarChart2,
  FiBook,
  FiCalendar,
  FiLogOut,
} from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts";

export default function DeveloperDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [communications, setCommunications] = useState([]);
  const [kpis, setKPIs] = useState([]);
  const [teams, setTeams] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const [newRequest, setNewRequest] = useState({
    teamId: "",
    managerId: "",
    reason: "",
  });
  const [newLeave, setNewLeave] = useState({
    fromDate: "",
    toDate: "",
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [taskRes, commRes, kpiRes, teamRes, transferRes, leaveRes, annRes] = await Promise.all([
        api.get(`/tasks/user/${user._id}`),
        api.get(`/communications/user/${user._id}`),
        api.get(`/kpis/user/${user._id}`),
        api.get(`/teams`),
        api.get(`/transfer-requests/user/${user._id}`),
        api.get(`/leave-requests/user/${user._id}`),
        api.get(`/announcements`),
      ]);
      setTasks(taskRes.data);
      setCommunications(commRes.data);
      setKPIs(kpiRes.data);
      setTeams(teamRes.data);
      setTransferRequests(transferRes.data);
      setLeaveRequests(leaveRes.data);
      setAnnouncements(annRes.data);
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

  const submitLeaveRequest = async () => {
    if (!newLeave.fromDate || !newLeave.toDate || !newLeave.reason) {
      alert("⚠️ Please fill all fields!");
      return;
    }
    try {
      await api.post("/leave-requests", {
        userId: user._id,
        ...newLeave,
      });
      alert("✅ Leave Request Submitted!");
      setNewLeave({ fromDate: "", toDate: "", reason: "" });
      loadData();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to submit leave request");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-8 text-center">👨‍💻 Developer</h2>
        <nav className="flex-1 space-y-2">
          {[
            { key: "dashboard", label: "Dashboard", icon: <FiHome /> },
            { key: "tasks", label: "My Tasks", icon: <FiCheckCircle /> },
            { key: "communications", label: "Communications", icon: <FiMessageSquare /> },
            { key: "transfer", label: "Transfer Request", icon: <FiGitPullRequest /> },
            { key: "leave", label: "Leave Request", icon: <FiCalendar /> },
            { key: "kpis", label: "My KPIs", icon: <FiBarChart2 /> },
            { key: "learning", label: "Learning Hub", icon: <FiBook /> },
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
  <Dashboard
    user={user}
    tasks={tasks}
    communications={communications}
    transferRequests={transferRequests}
    leaveRequests={leaveRequests}
    date={date}
    announcements={announcements}
  />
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
            {activeTab === "leave" && (
              <LeaveRequestTab
                newLeave={newLeave}
                setNewLeave={setNewLeave}
                submitLeaveRequest={submitLeaveRequest}
                leaveRequests={leaveRequests}
              />
            )}
            {activeTab === "learning" && <LearningHub />}
          </>
        )}
      </main>
    </div>
  );
}

/* 📋 Dashboard Overview */
/* 🏠 Dashboard Overview */
function Dashboard() {
  const [tasks, setTasks] = useState([
    { day: "Mon", completed: 3 },
    { day: "Tue", completed: 4 },
    { day: "Wed", completed: 2 },
    { day: "Thu", completed: 5 },
    { day: "Fri", completed: 1 },
  ]);

  const totalTasks = 15;
  const completedTasks = tasks.reduce((sum, t) => sum + t.completed, 0);
  const pendingTasks = totalTasks - completedTasks;
  const performancePercent = Math.round((completedTasks / totalTasks) * 100);

  const radialData = [
    { name: "Performance", value: performancePercent, fill: "#10b981" },
  ];

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">🏠 Dashboard Overview</h2>

      {/* 📊 Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow flex items-center">
          <span className="text-blue-500 text-3xl mr-4">📋</span>
          <div>
            <h2 className="text-lg font-semibold">{totalTasks}</h2>
            <p className="text-sm text-gray-500">Total Tasks</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow flex items-center">
          <span className="text-yellow-500 text-3xl mr-4">⏳</span>
          <div>
            <h2 className="text-lg font-semibold">{pendingTasks}</h2>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow flex items-center">
          <span className="text-green-500 text-3xl mr-4">✅</span>
          <div>
            <h2 className="text-lg font-semibold">{completedTasks}</h2>
            <p className="text-sm text-gray-500">Completed</p>
          </div>
        </div>
      </div>

      {/* 📈 Weekly Progress + 🎯 Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Bar Chart */}
        <div className="bg-white rounded-xl p-6 shadow">
          <h3 className="text-lg font-semibold mb-4">📅 Weekly Task Progress</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={tasks}>
              <XAxis dataKey="day" stroke="#6b7280" />
              <YAxis />
              <Tooltip
                contentStyle={{ backgroundColor: "#f9fafb", borderRadius: "8px" }}
              />
              <Bar dataKey="completed" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Ring */}
        <div className="bg-white rounded-xl p-6 shadow flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-4">🎯 Overall Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="70%"
              outerRadius="100%"
              barSize={20}
              data={radialData}
              startAngle={90}
              endAngle={-270}
            >
              <RadialBar
                minAngle={15}
                clockWise
                dataKey="value"
                cornerRadius={10}
              />
              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-3xl font-bold fill-gray-800"
              >
                {performancePercent}%
              </text>
            </RadialBarChart>
          </ResponsiveContainer>
          <p className="text-gray-500 mt-2">
            {performancePercent >= 80
              ? "🌟 Excellent!"
              : performancePercent >= 50
              ? "👍 Good Progress"
              : "🚀 Keep Pushing"}
          </p>
        </div>
      </div>

      {/* 📢 Announcements */}
      <div className="bg-white rounded-xl p-6 shadow mt-6">
        <h3 className="text-lg font-semibold mb-4">📢 Announcements</h3>
        <ul className="space-y-3">
          <li className="border-b pb-2">
            <p className="font-medium">Team meeting on Friday</p>
            <p className="text-sm text-gray-500">
              Please prepare sprint updates before 4 PM.
            </p>
          </li>
          <li>
            <p className="font-medium">New coding standards released</p>
            <p className="text-sm text-gray-500">
              Check the Knowledge Hub for more info.
            </p>
          </li>
        </ul>
      </div>
    </section>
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

/* 📝 Tasks */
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

/* 🗓️ Leave Requests */
function LeaveRequestTab({ newLeave, setNewLeave, submitLeaveRequest, leaveRequests }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">🗓️ Leave Request</h2>
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-600 mb-2">From Date</label>
            <input
              type="date"
              value={newLeave.fromDate}
              onChange={(e) => setNewLeave({ ...newLeave, fromDate: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            />
          </div>
          <div>
            <label className="block text-gray-600 mb-2">To Date</label>
            <input
              type="date"
              value={newLeave.toDate}
              onChange={(e) => setNewLeave({ ...newLeave, toDate: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            />
          </div>
        </div>
        <label className="block text-gray-600 mb-2">Reason</label>
        <textarea
          rows="4"
          value={newLeave.reason}
          onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-4"
          placeholder="Explain your reason..."
        />
        <button
          onClick={submitLeaveRequest}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          ✉️ Submit Leave
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">📋 My Leave Requests</h3>
        {leaveRequests.length === 0 ? (
          <p className="text-gray-500">No leave requests yet.</p>
        ) : (
          <table className="w-full text-sm text-center border">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-2 px-4 border">From</th>
                <th className="py-2 px-4 border">To</th>
                <th className="py-2 px-4 border">Reason</th>
                <th className="py-2 px-4 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {leaveRequests.map((r) => (
                <tr key={r._id} className="border hover:bg-gray-50">
                  <td className="py-2 px-4 border">{r.fromDate}</td>
                  <td className="py-2 px-4 border">{r.toDate}</td>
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

/* 🎓 Learning Hub */
function LearningHub() {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">🎓 Learning Hub</h2>
      <div className="bg-white rounded-lg shadow p-6">
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li>
            <a href="#" className="text-indigo-600 hover:underline">
              React Best Practices
            </a>
          </li>
          <li>
            <a href="#" className="text-indigo-600 hover:underline">
              Node.js Clean Code Guide
            </a>
          </li>
          <li>
            <a href="#" className="text-indigo-600 hover:underline">
              Agile Methodology Overview
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
