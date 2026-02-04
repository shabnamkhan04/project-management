import React, { useState, useEffect, useContext } from "react";
import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiMessageSquare,
  FiGitPullRequest,
  FiBarChart2,
  FiLogOut,
  FiChevronDown,
  FiCheckCircle,
  FiCalendar,
  FiMoon,
  FiSun,
  FiSearch,
  FiFilter,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { AuthContext } from "../../contexts/AuthContext";
import api from "../../services/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function ManagerDashboard() {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeMenu, setActiveMenu] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const [team, setTeam] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [requests, setRequests] = useState([]);
  const [date, setDate] = useState(new Date());

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("All");

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [teamData, taskData, msgData, reqData] = await Promise.all([
          api.get("/manager/team"),
          api.get("/manager/tasks"),
          api.get("/manager/messages"),
          api.get("/manager/requests"),
        ]);
        setTeam(teamData.data);
        setTasks(taskData.data);
        setMessages(msgData.data);
        setRequests(reqData.data);
      } catch (err) {
        console.error("Failed fetching data:", err);
      }
    };
    fetchData();
  }, []);

  const menuSections = [
    {
      label: "Admin",
      icon: <FiUsers />,
      items: [
        { key: "dashboard", label: "Dashboard", icon: <FiHome /> },
        { key: "team", label: "Team Members", icon: <FiUsers /> },
      ],
    },
    {
      label: "Developer",
      icon: <FiClipboard />,
      items: [
        { key: "assign", label: "Assign Tasks", icon: <FiClipboard /> },
        { key: "reports", label: "Reports", icon: <FiBarChart2 /> },
      ],
    },
    {
      label: "Communication",
      icon: <FiMessageSquare />,
      items: [
        { key: "messages", label: "Messages", icon: <FiMessageSquare /> },
        { key: "requests", label: "Requests", icon: <FiGitPullRequest /> },
      ],
    },
  ];

  const themeClasses = darkMode
    ? "bg-gray-900 text-gray-100"
    : "bg-gray-100 text-gray-900";

  return (
    <div className={`flex min-h-screen transition ${themeClasses}`}>
      {/* Sidebar */}
      <aside
        className={`w-72 ${
          darkMode ? "bg-gray-800" : "bg-gray-900"
        } text-white p-6 flex flex-col shadow-xl`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">👨‍💼 Manager Panel</h2>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg hover:bg-gray-700"
          >
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>
        </div>

        <nav className="flex-1 space-y-4">
          {menuSections.map((section) => (
            <div key={section.label}>
              <button
                onClick={() =>
                  setActiveMenu(activeMenu === section.label ? null : section.label)
                }
                className="w-full flex justify-between items-center px-4 py-2 rounded-lg hover:bg-gray-700 transition"
              >
                <span className="flex items-center gap-2">
                  {section.icon} {section.label}
                </span>
                <FiChevronDown
                  className={`transform transition ${
                    activeMenu === section.label ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeMenu === section.label && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pl-6 mt-2 space-y-2"
                  >
                    {section.items.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => setActiveTab(item.key)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
                          activeTab === item.key
                            ? "bg-indigo-600"
                            : "hover:bg-gray-700"
                        }`}
                      >
                        {item.icon} {item.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <button
          onClick={logout}
          className="mt-6 flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
        >
          <FiLogOut /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <Dashboard date={date} tasks={tasks} team={team} />
          )}
          {activeTab === "team" && (
            <TeamMembers team={team} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          )}
          {activeTab === "assign" && <AssignTask team={team} />}
          {activeTab === "messages" && (
            <Messages messages={messages} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
          )}
          {activeTab === "requests" && <Requests requests={requests} />}
          {activeTab === "reports" && (
            <Reports
              tasks={tasks}
              taskFilter={taskFilter}
              setTaskFilter={setTaskFilter}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ✅ Dashboard
function Dashboard({ date, tasks, team }) {
  const chartData = [
    { name: "Completed", value: tasks.filter(t => t.status === "Completed").length },
    { name: "Pending", value: tasks.filter(t => t.status === "Pending").length },
    { name: "In Progress", value: tasks.filter(t => t.status === "In Progress").length },
  ];

  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <h1 className="text-2xl font-bold">📊 Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <FiCalendar /> Calendar
          </h2>
          <Calendar value={date} />
        </div>

        <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
          <h2 className="font-semibold mb-2">👥 Team Members</h2>
          <p className="text-4xl font-bold text-indigo-600">{team.length}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
          <h2 className="font-semibold mb-2">🧾 Task Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// ✅ Team Members (with search)
function TeamMembers({ team, searchQuery, setSearchQuery }) {
  const filteredTeam = team.filter((member) =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">👥 Team Members</h2>
        <div className="flex items-center border rounded-lg px-2">
          <FiSearch className="text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2 outline-none p-1 bg-transparent"
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTeam.map((member) => (
          <motion.div
            key={member.id}
            whileHover={{ scale: 1.03 }}
            className="bg-white p-4 rounded-xl shadow"
          >
            <h3 className="font-semibold text-lg">{member.name}</h3>
            <p className="text-sm text-gray-500">Role: {member.role}</p>
            <p className="text-sm text-gray-500">Tasks: {member.taskCount}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ✅ Reports with filter
function Reports({ tasks, taskFilter, setTaskFilter }) {
  const filteredTasks =
    taskFilter === "All" ? tasks : tasks.filter((t) => t.status === taskFilter);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">📈 Reports</h2>
        <div className="flex items-center gap-2">
          <FiFilter />
          <select
            value={taskFilter}
            onChange={(e) => setTaskFilter(e.target.value)}
            className="border p-2 rounded-lg"
          >
            <option>All</option>
            <option>Completed</option>
            <option>Pending</option>
            <option>In Progress</option>
          </select>
        </div>
      </div>
      <div className="bg-white p-4 rounded-xl shadow">
        <p>Total tasks: {filteredTasks.length}</p>
      </div>
    </div>
  );
}

// ✅ Assign Task
function AssignTask({ team }) {
  const [task, setTask] = useState({ title: "", description: "", assignee: "" });

  const handleAssign = async () => {
    await api.post("/manager/assign-task", task);
    alert("✅ Task assigned successfully!");
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow max-w-lg">
      <h2 className="text-xl font-bold mb-4">📝 Assign Task</h2>
      <input
        type="text"
        placeholder="Task Title"
        className="w-full border p-2 mb-3 rounded"
        onChange={(e) => setTask({ ...task, title: e.target.value })}
      />
      <textarea
        placeholder="Task Description"
        className="w-full border p-2 mb-3 rounded"
        onChange={(e) => setTask({ ...task, description: e.target.value })}
      />
      <select
        className="w-full border p-2 mb-3 rounded"
        onChange={(e) => setTask({ ...task, assignee: e.target.value })}
      >
        <option value="">Select Team Member</option>
        {team.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
      <button
        onClick={handleAssign}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
      >
        <FiCheckCircle className="inline-block mr-2" /> Assign
      </button>
    </div>
  );
}

// ✅ Messages with search
function Messages({ messages, searchQuery, setSearchQuery }) {
  const filtered = messages.filter((msg) =>
    msg.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">💬 Messages</h2>
        <div className="flex items-center border rounded-lg px-2">
          <FiSearch className="text-gray-500" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2 outline-none p-1 bg-transparent"
          />
        </div>
      </div>
      <div className="space-y-3">
        {filtered.map((msg) => (
          <div key={msg.id} className="bg-white p-4 rounded-xl shadow">
            <p className="font-semibold">{msg.subject}</p>
            <p className="text-gray-700">{msg.content}</p>
            <span className="text-sm text-gray-500">From: {msg.senderName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ✅ Requests
function Requests({ requests }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📩 Requests</h2>
      <div className="space-y-3">
        {requests.map((req) => (
          <div key={req.id} className="bg-white p-4 rounded-xl shadow">
            <p className="font-semibold">{req.type} Request</p>
            <p className="text-gray-700">{req.reason}</p>
            <p className="text-sm text-gray-500">Status: {req.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
