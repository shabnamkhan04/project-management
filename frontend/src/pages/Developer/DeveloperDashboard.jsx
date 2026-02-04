// ✅ frontend/src/pages/Developer/DeveloperDashboard.jsx
import React, { useEffect, useState, useContext,useRef } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { FiChevronDown, FiChevronUp, FiSearch,FiPaperclip, FiPlusCircle,FiSend } from "react-icons/fi";
import {
  FiHome,
  FiCheckCircle,
  FiMessageSquare,
  FiGitPullRequest,
  FiBarChart2,
  FiBook,
  FiCalendar,
  FiLogOut,
  FiUser,
  FiUsers,
  FiClock,          // ✅ Add this line
  FiBriefcase,      // ✅ if using <FiBriefcase />
  FiTool,           // ✅ if using <FiTool />
  FiMessageCircle,  // ✅ if using <FiMessageCircle />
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
// put this above your DeveloperDashboard component (below imports)
function DropdownMenu({ title, icon, items = [], activeTab, setActiveTab }) {
  const [open, setOpen] = useState(false);

  const handleSelect = (key) => {
    setActiveTab(key);
    setOpen(false); // close menu after selection
  };

  return (
    <div className="select-none">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-2 hover:bg-gray-700 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="text-sm">{title}</span>
        </div>
        {open ? <FiChevronUp className="text-gray-300" /> : <FiChevronDown className="text-gray-300" />}
      </button>

      {open && (
        <div className="mt-2 ml-6 space-y-1">
          {items.map((it) => (
            <button
              key={it.key}
              onClick={() => handleSelect(it.key)}
              className={`w-full text-left px-3 py-1 rounded-md transition ${
                activeTab === it.key ? "bg-gray-700 text-white" : "text-gray-300 hover:bg-gray-700"
              }`}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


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
  const [managerMessages, setManagerMessages] = useState([]);
  const [teamLeaderMessages, setTeamLeaderMessages] = useState([]);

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
      const [
        taskRes,
        commRes,
        kpiRes,
        teamRes,
        transferRes,
        leaveRes,
        annRes,
        mgrMsgRes,
        tlMsgRes,
      ] = await Promise.all([
        api.get(`/tasks/user/${user._id}`),
        api.get(`/communications/user/${user._id}`),
        api.get(`/kpis/user/${user._id}`),
        api.get(`/teams`),
        api.get(`/transfer-requests/user/${user._id}`),
        api.get(`/leave-requests/user/${user._id}`),
        api.get(`/announcements`),
        api.get(`/developer/manager-messages`),
        api.get(`/developer/teamleader-messages`),
      ]);
      setTasks(taskRes.data);
      setCommunications(commRes.data);
      setKPIs(kpiRes.data);
      setTeams(teamRes.data);
      setTransferRequests(transferRes.data);
      setLeaveRequests(leaveRes.data);
      setAnnouncements(annRes.data);
      setManagerMessages(mgrMsgRes.data);
      setTeamLeaderMessages(tlMsgRes.data);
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
{/* Sidebar */}
<aside className="w-64 h-screen bg-gray-800 text-white p-6 flex flex-col overflow-y-auto">
  <h2 className="text-2xl font-bold mb-8 text-center">👨‍💻 Developer</h2>

  <nav className="flex-1 space-y-3 text-sm">
    {/* Dashboard - direct */}
    <div
      onClick={() => setActiveTab("dashboard")}
      className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
        activeTab === "dashboard" ? "bg-gray-700" : "hover:bg-gray-700"
      }`}
    >
      <FiHome /> <span>Dashboard</span>
    </div>

    {/* Work */}
    <DropdownMenu
      title="Work"
      icon={<FiBriefcase />}
      items={[
        { key: "tasks", label: "My Tasks" },
        { key: "projects", label: "Projects" },
        { key: "timesheet", label: "Timesheet" },
        { key: "tools", label: "Dev Tools" },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* People */}
    <DropdownMenu
      title="People"
      icon={<FiUsers />}
      items={[
        { key: "communications", label: "Communications" },
        { key: "manager", label: "Manager" },
        { key: "teamleader", label: "Team Leader" },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* Requests */}
    <DropdownMenu
      title="Requests"
      icon={<FiCalendar />}
      items={[
        { key: "transfer", label: "Transfer Request" },
        { key: "leave", label: "Leave Request" },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* Performance */}
    <DropdownMenu
      title="Performance"
      icon={<FiBarChart2 />}
      items={[
        { key: "kpis", label: "My KPIs" },
        { key: "learning", label: "Learning Hub" },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* Feedback - direct */}
    <div
      onClick={() => setActiveTab("feedback")}
      className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
        activeTab === "feedback" ? "bg-gray-700" : "hover:bg-gray-700"
      }`}
    >
      <FiMessageCircle /> <span>Feedback</span>
    </div>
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
            {activeTab === "communications" && (
              <CommunicationsTab communications={communications} />
            )}
            {activeTab === "manager" && <ManagerTab />}
            {activeTab === "teamleader" && <TeamLeaderTab />}

            {activeTab === "timesheet" && <TimesheetTab />}
            {activeTab === "projects" && <ProjectsTab />}
            {activeTab === "tools" && <ToolsTab />}
            {activeTab === "feedback" && <FeedbackTab />}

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

/* 🧭 Dashboard Overview */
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
function TeamLeaderTab() {
  const [notes] = useState([
    { title: "Update Documentation", deadline: "2025-10-08" },
    { title: "Fix API response bug", deadline: "2025-10-07" },
  ]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">👥 Team Leader Notes</h2>
      <ul className="space-y-3">
        {notes.map((n, i) => (
          <li key={i} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
            <div>
              <p className="font-medium">{n.title}</p>
              <span className="text-xs text-gray-500">Deadline: {n.deadline}</span>
            </div>
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
              Pending
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
function ManagerTab() {
  const [messages, setMessages] = useState([
    {
      subject: "Sprint Review",
      content: "Please prepare sprint summary by EOD.",
      date: "2025-10-06",
    },
    {
      subject: "Code Freeze",
      content: "Freeze starts on Oct 10th.",
      date: "2025-10-04",
    },
  ]);

  const [openIndex, setOpenIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [newMsg, setNewMsg] = useState({ subject: "", content: "" });

  // ✅ Toggle collapse
  const toggleOpen = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // ✅ Add new message
  const addMessage = () => {
    if (!newMsg.subject || !newMsg.content)
      return alert("Please fill in both fields");
    setMessages([
      {
        ...newMsg,
        date: new Date().toISOString().split("T")[0],
      },
      ...messages,
    ]);
    setNewMsg({ subject: "", content: "" });
  };

  // ✅ Filter messages
  const filteredMessages = messages.filter(
    (m) =>
      m.subject.toLowerCase().includes(search.toLowerCase()) ||
      m.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-semibold mb-2">👨‍💼 Manager Messages</h2>

      {/* 🔍 Search */}
      <div className="flex items-center bg-white p-2 rounded-lg shadow w-full md:w-1/2">
        <FiSearch className="text-gray-500 mx-2" />
        <input
          type="text"
          placeholder="Search messages..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none p-1"
        />
      </div>

      {/* ➕ Add Message */}
      <div className="bg-white p-4 rounded-lg shadow space-y-2">
        <h3 className="font-semibold">📨 Add New Message</h3>
        <input
          className="border p-2 rounded w-full"
          placeholder="Subject"
          value={newMsg.subject}
          onChange={(e) => setNewMsg({ ...newMsg, subject: e.target.value })}
        />
        <textarea
          className="border p-2 rounded w-full"
          rows="3"
          placeholder="Content"
          value={newMsg.content}
          onChange={(e) => setNewMsg({ ...newMsg, content: e.target.value })}
        />
        <button
          onClick={addMessage}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          <FiSend /> Add Message
        </button>
      </div>

      {/* 📋 Message List */}
      <div className="space-y-3">
        {filteredMessages.length === 0 ? (
          <p className="text-gray-500">No messages found.</p>
        ) : (
          filteredMessages.map((msg, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow border-l-4 border-blue-500 transition-all duration-300"
            >
              <div
                className="p-4 flex justify-between items-center cursor-pointer"
                onClick={() => toggleOpen(i)}
              >
                <div>
                  <h3 className="font-bold text-lg">{msg.subject}</h3>
                  <span className="text-xs text-gray-500">📅 {msg.date}</span>
                </div>
                {openIndex === i ? (
                  <FiChevronUp className="text-gray-500" />
                ) : (
                  <FiChevronDown className="text-gray-500" />
                )}
              </div>

              {openIndex === i && (
                <div className="px-4 pb-4 text-gray-700 border-t">
                  {msg.content}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
function CommunicationsTab() {
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [sender, setSender] = useState("");
  const [filter, setFilter] = useState("");
  const bottomRef = useRef(null);

  const sendMessage = () => {
    if (!msg.trim() || !sender.trim()) {
      alert("Please enter both sender name and message");
      return;
    }

    const newMsg = {
      text: msg,
      sender,
      time: new Date().toLocaleTimeString(),
      type: "Update",
    };
    setMessages([newMsg, ...messages]);
    setMsg("");
  };

  // Auto-scroll to bottom when new message added
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const filteredMessages = messages.filter(
    (m) =>
      m.text.toLowerCase().includes(filter.toLowerCase()) ||
      m.sender.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-semibold">💬 Communications</h2>

      {/* 🔍 Search Bar */}
      <div className="flex items-center bg-white p-2 rounded-lg shadow w-full md:w-1/2">
        <FiSearch className="text-gray-500 mx-2" />
        <input
          type="text"
          placeholder="Search messages..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full outline-none p-1"
        />
      </div>

      {/* 📝 New Message Form */}
      <div className="bg-white p-4 rounded-lg shadow space-y-3">
        <input
          type="text"
          placeholder="Your Name"
          value={sender}
          onChange={(e) => setSender(e.target.value)}
          className="border rounded p-2 w-full"
        />
        <textarea
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          rows={3}
          placeholder="Write a message..."
          className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={sendMessage}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          <FiSend /> Send Message
        </button>
      </div>

      {/* 💬 Messages Display */}
      <div className="max-h-[400px] overflow-y-auto space-y-3 bg-gray-50 p-3 rounded-lg shadow-inner">
        {filteredMessages.length === 0 ? (
          <p className="text-gray-500 text-center">No messages yet.</p>
        ) : (
          filteredMessages.map((m, i) => (
            <div
              key={i}
              className="bg-white p-3 rounded-lg shadow-sm border border-gray-200"
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold text-blue-700">{m.sender}</span>
                <span className="text-xs text-gray-500">🕒 {m.time}</span>
              </div>
              <p className="text-gray-800 mt-1">{m.text}</p>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded mt-2 inline-block">
                {m.type}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
function TasksTab() {
  const [tasks, setTasks] = useState([
    { id: 1, title: "Fix login bug", status: "In Progress", priority: "High" },
    { id: 2, title: "Update docs", status: "Pending", priority: "Low" },
  ]);
  const [newTask, setNewTask] = useState({ title: "", status: "Pending", priority: "Medium" });
  const [filter, setFilter] = useState("All");

  const addTask = () => {
    if (!newTask.title) return alert("Please enter task title");
    setTasks([...tasks, { ...newTask, id: Date.now() }]);
    setNewTask({ title: "", status: "Pending", priority: "Medium" });
  };

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const filtered = filter === "All" ? tasks : tasks.filter((t) => t.status === filter);

  const getStatusColor = (status) => {
    return status === "Completed"
      ? "bg-green-100 text-green-700"
      : status === "In Progress"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-gray-100 text-gray-700";
  };

  const completed = tasks.filter((t) => t.status === "Completed").length;
  const progress = Math.round((completed / tasks.length) * 100) || 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">🧾 My Tasks</h2>

      {/* Progress */}
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="mb-2 text-sm text-gray-500">Progress: {progress}%</p>
        <div className="w-full bg-gray-200 h-3 rounded-full">
          <div
            className="bg-blue-500 h-3 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Add Task */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-2">➕ Add Task</h3>
        <div className="grid md:grid-cols-3 gap-2">
          <input
            placeholder="Task Title"
            className="border p-2 rounded"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          />
          <select
            className="border p-2 rounded"
            value={newTask.status}
            onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <select
            className="border p-2 rounded"
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
        <button
          onClick={addTask}
          className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Task
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        {["All", "Pending", "In Progress", "Completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full border ${
              filter === f ? "bg-blue-600 text-white" : "bg-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">Title</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Priority</th>
              <th className="p-2 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="p-2">{t.title}</td>
                <td className="p-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(t.status)}`}>
                    {t.status}
                  </span>
                </td>
                <td className="p-2">{t.priority}</td>
                <td className="p-2 text-center">
                  <button
                    onClick={() => deleteTask(t.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ✅ TasksTab - View Assigned Tasks */
function TimesheetTab() {
  const [logs, setLogs] = useState([
    { date: "2025-10-06", in: "09:00", out: "18:00", hours: 9 },
  ]);
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">🕒 My Timesheet</h2>
      <table className="min-w-full bg-white rounded-lg shadow">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Date</th>
            <th className="p-2">Clock In</th>
            <th className="p-2">Clock Out</th>
            <th className="p-2">Hours</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.date} className="border-t">
              <td className="p-2">{log.date}</td>
              <td className="p-2">{log.in}</td>
              <td className="p-2">{log.out}</td>
              <td className="p-2">{log.hours}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ToolsTab() {
  const tools = [
    { name: "Jira Board", url: "https://jira.company.com" },
    { name: "Git Repository", url: "https://github.com/org/repo" },
    { name: "CI/CD Dashboard", url: "https://jenkins.company.com" },
    { name: "API Docs", url: "https://docs.company.com" },
  ];
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">🧰 Developer Tools</h2>
      <ul className="space-y-2">
        {tools.map((t) => (
          <li key={t.name}>
            <a
              href={t.url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 hover:underline"
            >
              {t.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
function ProjectsTab() {
  const [projects] = useState([
    { name: "Project Alpha", role: "Frontend Dev", deadline: "2025-10-30", status: "In Progress" },
    { name: "Internal Tool", role: "Fullstack", deadline: "2025-11-15", status: "Planning" },
  ]);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📦 Projects</h2>
      <table className="min-w-full bg-white rounded-lg shadow">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Deadline</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.name} className="border-t">
              <td className="p-2">{p.name}</td>
              <td className="p-2">{p.role}</td>
              <td className="p-2">{p.deadline}</td>
              <td className="p-2">{p.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
 function FeedbackTab() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [feedback, setFeedback] = useState({
    text: "",
    category: "Bug",
    priority: "Medium",
    file: null,
  });
  const [search, setSearch] = useState("");

  const handleSubmit = () => {
    if (!feedback.text.trim()) return alert("⚠️ Please enter feedback");

    const newItem = {
      ...feedback,
      id: Date.now(),
      date: new Date().toLocaleString(),
      status: "Open",
    };

    setFeedbackList([newItem, ...feedbackList]);
    setFeedback({ text: "", category: "Bug", priority: "Medium", file: null });
    alert("✅ Feedback submitted successfully!");
  };

  const handleFile = (e) => {
    setFeedback({ ...feedback, file: e.target.files[0] });
  };

  const markResolved = (id) => {
    setFeedbackList(
      feedbackList.map((f) =>
        f.id === id ? { ...f, status: "Resolved" } : f
      )
    );
  };

  const filteredList = feedbackList.filter(
    (f) =>
      f.text.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase()) ||
      f.priority.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status) =>
    status === "Resolved"
      ? "bg-green-100 text-green-700"
      : "bg-yellow-100 text-yellow-700";

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-2">🎙️ Feedback / Helpdesk</h2>

      {/* 🔍 Search */}
      <div className="flex items-center bg-white p-2 rounded-lg shadow w-full md:w-1/2">
        <FiSearch className="text-gray-500 mx-2" />
        <input
          type="text"
          placeholder="Search feedback..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none p-1"
        />
      </div>

      {/* 📝 New Feedback */}
      <div className="bg-white p-4 rounded-lg shadow space-y-3">
        <textarea
          value={feedback.text}
          onChange={(e) => setFeedback({ ...feedback, text: e.target.value })}
          className="w-full border p-2 rounded"
          rows={4}
          placeholder="Describe your issue, suggestion, or question..."
        />

        <div className="grid md:grid-cols-3 gap-3">
          <select
            value={feedback.category}
            onChange={(e) =>
              setFeedback({ ...feedback, category: e.target.value })
            }
            className="border p-2 rounded"
          >
            <option>Bug</option>
            <option>Suggestion</option>
            <option>Support</option>
            <option>Other</option>
          </select>

          <select
            value={feedback.priority}
            onChange={(e) =>
              setFeedback({ ...feedback, priority: e.target.value })
            }
            className="border p-2 rounded"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <label className="flex items-center border p-2 rounded cursor-pointer gap-2">
            <FiPaperclip /> Attach File
            <input
              type="file"
              className="hidden"
              onChange={handleFile}
              accept=".png,.jpg,.jpeg,.pdf,.docx"
            />
            {feedback.file && (
              <span className="text-xs text-gray-500">{feedback.file.name}</span>
            )}
          </label>
        </div>

        <button
          onClick={handleSubmit}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          <FiSend /> Submit Feedback
        </button>
      </div>

      {/* 📋 Feedback List */}
      <div className="space-y-3">
        {filteredList.length === 0 ? (
          <p className="text-gray-500">No feedback yet.</p>
        ) : (
          filteredList.map((f) => (
            <div
              key={f.id}
              className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">{f.category} ({f.priority})</h3>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(
                    f.status
                  )}`}
                >
                  {f.status}
                </span>
              </div>
              <p className="text-gray-700 mb-2">{f.text}</p>
              <div className="text-xs text-gray-500 mb-2">
                📅 {f.date}
              </div>
              {f.file && (
                <div className="text-xs text-blue-600">
                  📎 Attached: {f.file.name}
                </div>
              )}
              {f.status !== "Resolved" && (
                <button
                  onClick={() => markResolved(f.id)}
                  className="mt-2 text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                >
                  <FiCheckCircle className="inline-block mr-1" />
                  Mark Resolved
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}



function KPIsTab({ initialKpis = [] }) {
  const [kpis, setKpis] = useState(initialKpis);
  const [newMetric, setNewMetric] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newGoal, setNewGoal] = useState("");

  const addKpi = () => {
    if (!newMetric || !newValue) return alert("Please fill all fields");
    setKpis([
      ...kpis,
      {
        _id: Date.now(),
        metric: newMetric,
        value: Number(newValue),
        goal: Number(newGoal) || 100,
        trend: Math.random() > 0.5 ? "up" : "down",
        updated: new Date().toLocaleString(),
      },
    ]);
    setNewMetric("");
    setNewValue("");
    setNewGoal("");
  };

  const deleteKpi = (id) => {
    setKpis(kpis.filter((k) => k._id !== id));
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">📊 My KPIs</h2>

      {/* Add KPI Form */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold mb-2">➕ Add New KPI</h3>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            value={newMetric}
            onChange={(e) => setNewMetric(e.target.value)}
            placeholder="Metric (e.g. Code Quality)"
            className="border p-2 rounded"
          />
          <input
            type="number"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="Current Value"
            className="border p-2 rounded"
          />
          <input
            type="number"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Goal (optional)"
            className="border p-2 rounded"
          />
        </div>
        <button
          onClick={addKpi}
          className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
        >
          <FiPlusCircle /> Add KPI
        </button>
      </div>

      {/* KPI Cards */}
      {kpis.length === 0 ? (
        <p className="text-gray-500">No KPIs available yet.</p>
      ) : (
        <div className="grid gap-4">
          {kpis.map((kpi) => {
            const progress = Math.min((kpi.value / (kpi.goal || 100)) * 100, 100);
            const color = getProgressColor(progress);
            return (
              <div
                key={kpi._id}
                className="bg-white p-4 rounded-lg shadow space-y-2 relative"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-lg">{kpi.metric}</span>
                  <div className="flex items-center gap-2">
                    {kpi.trend === "up" ? (
                      <FiTrendingUp className="text-green-500" />
                    ) : (
                      <FiTrendingDown className="text-red-500" />
                    )}
                    <span className="font-semibold">{kpi.value}</span>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  🎯 Goal: {kpi.goal} | 🕒 Updated: {kpi.updated}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={`${color} h-2 rounded-full`} style={{ width: `${progress}%` }} />
                </div>
                <div className="absolute top-3 right-3 flex gap-2">
                  <button
                    onClick={() => deleteKpi(kpi._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { KPIsTab };

/* 🔄 Transfer Request */
function TransferRequestTab({
  newRequest,
  setNewRequest,
  submitTransferRequest,
  transferRequests,
  teams,
}) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">🔄 Request Transfer</h2>
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <select
            value={newRequest.teamId}
            onChange={(e) =>
              setNewRequest({ ...newRequest, teamId: e.target.value })
            }
            className="border p-2 rounded"
          >
            <option value="">Select Team</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Manager ID"
            value={newRequest.managerId}
            onChange={(e) =>
              setNewRequest({ ...newRequest, managerId: e.target.value })
            }
            className="border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Reason"
            value={newRequest.reason}
            onChange={(e) =>
              setNewRequest({ ...newRequest, reason: e.target.value })
            }
            className="border p-2 rounded"
          />
        </div>
        <button
          onClick={submitTransferRequest}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit Request
        </button>
      </div>

      <h3 className="font-semibold mb-2">📋 Your Requests</h3>
      <table className="min-w-full bg-white rounded-lg shadow">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2">Team</th>
            <th className="p-2">Manager</th>
            <th className="p-2">Reason</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {transferRequests.map((r) => (
            <tr key={r._id} className="border-t">
              <td className="p-2">{r.teamName}</td>
              <td className="p-2">{r.managerName}</td>
              <td className="p-2">{r.reason}</td>
              <td className="p-2">
                <span
                  className={`px-2 py-1 text-sm rounded ${
                    r.status === "Approved"
                      ? "bg-green-100 text-green-700"
                      : r.status === "Rejected"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {r.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* 🌴 Leave Request */
function LeaveRequestTab({
  newLeave,
  setNewLeave,
  submitLeaveRequest,
  leaveRequests,
}) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">🌴 Leave Requests</h2>
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <input
            type="date"
            value={newLeave.fromDate}
            onChange={(e) =>
              setNewLeave({ ...newLeave, fromDate: e.target.value })
            }
            className="border p-2 rounded"
          />
          <input
            type="date"
            value={newLeave.toDate}
            onChange={(e) =>
              setNewLeave({ ...newLeave, toDate: e.target.value })
            }
            className="border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Reason"
            value={newLeave.reason}
            onChange={(e) =>
              setNewLeave({ ...newLeave, reason: e.target.value })
            }
            className="border p-2 rounded"
          />
        </div>
        <button
          onClick={submitLeaveRequest}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit Leave
        </button>
      </div>

      <h3 className="font-semibold mb-2">📋 Your Leave History</h3>
      <table className="min-w-full bg-white rounded-lg shadow">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2">From</th>
            <th className="p-2">To</th>
            <th className="p-2">Reason</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {leaveRequests.map((r) => (
            <tr key={r._id} className="border-t">
              <td className="p-2">{r.fromDate}</td>
              <td className="p-2">{r.toDate}</td>
              <td className="p-2">{r.reason}</td>
              <td className="p-2">
                <span
                  className={`px-2 py-1 text-sm rounded ${
                    r.status === "Approved"
                      ? "bg-green-100 text-green-700"
                      : r.status === "Rejected"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {r.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* 🎓 Learning Hub */
function LearningHub() {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">🎓 Learning Hub</h2>
      <p className="text-gray-500 mb-4">
        Explore learning resources to upskill.
      </p>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <a
            href="https://react.dev"
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            React Official Docs
          </a>
        </li>
        <li>
          <a
            href="https://developer.mozilla.org/"
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            MDN Web Docs
          </a>
        </li>
        <li>
          <a
            href="https://roadmap.sh"
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            Developer Roadmaps
          </a>
        </li>
      </ul>
    </div>
  );
}
/* 💬 MessagesTab */
function MessagesTab({ messages }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">💬 Messages</h2>
      {messages.length === 0 ? (
        <p className="text-gray-500">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((msg) => (
            <li key={msg._id} className="bg-white p-4 rounded-lg shadow">
              <h3 className="font-semibold">{msg.subject}</h3>
              <p className="text-gray-600">{msg.message}</p>
              <p className="text-sm text-gray-400 mt-2">From: {msg.senderName}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

