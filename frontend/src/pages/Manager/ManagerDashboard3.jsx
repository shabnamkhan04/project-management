import React, { useState, useEffect, useContext, useMemo } from "react";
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
  FiPlus,
  FiEdit,
  FiTrash2,
  FiX,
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

// Small inline Toast (no library) ------------------------------------------------
function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed right-6 top-6 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className={`px-4 py-2 rounded shadow ${t.type === "error" ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}
            onClick={() => removeToast(t.id)}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// Reusable Modal ----------------------------------------------------------------
function Modal({ open, title, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.98, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: 10 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-2xl w-full p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <button onClick={onClose} className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700">
                <FiX />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Main export -------------------------------------------------------------------
export default function ManagerDashboard() {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeMenu, setActiveMenu] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("app:theme") === "dark";
    } catch {
      return false;
    }
  });

  // Data states
  const [team, setTeam] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [requests, setRequests] = useState([]);
  const [date, setDate] = useState(new Date());

  // UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("All");
  const [loading, setLoading] = useState(false);

  // Modal / Form states
  const [assignOpen, setAssignOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", description: "", assignee: "", dueDate: "" });
  const [toasts, setToasts] = useState([]);

  // pagination (simple)
  const [page, setPage] = useState(1);
  const perPage = 8;

  // Fetch Data -----------------------------------------------------------------
  useEffect(() => {
    fetchAll();
  }, []);

  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((s) => [...s, { id, message, type }]);
    setTimeout(() => setToasts((s) => s.filter((t) => t.id !== id)), 5000);
  };

  const removeToast = (id) => setToasts((s) => s.filter((t) => t.id !== id));

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [teamData, taskData, msgData, reqData] = await Promise.all([
        api.get("/manager/team"),
        api.get("/manager/tasks"),
        api.get("/manager/messages"),
        api.get("/manager/requests"),
      ]);
      setTeam(teamData.data || []);
      setTasks(taskData.data || []);
      setMessages(msgData.data || []);
      setRequests(reqData.data || []);
    } catch (err) {
      console.error("Failed fetching data:", err);
      addToast("Failed to fetch data. Check your connection.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Dark mode persistence
  useEffect(() => {
    try {
      localStorage.setItem("app:theme", darkMode ? "dark" : "light");
    } catch {}
  }, [darkMode]);

  // Derived data for charts
  const chartData = useMemo(() => {
    return [
      { name: "Completed", value: tasks.filter((t) => t.status === "Completed").length },
      { name: "Pending", value: tasks.filter((t) => t.status === "Pending").length },
      { name: "In Progress", value: tasks.filter((t) => t.status === "In Progress").length },
    ];
  }, [tasks]);

  // Filters / Search
  const filteredTasks = useMemo(() => {
    let data = tasks;
    if (taskFilter !== "All") data = data.filter((t) => t.status === taskFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.assigneeName && t.assigneeName.toLowerCase().includes(q))
      );
    }
    return data;
  }, [tasks, taskFilter, searchQuery]);

  const paginatedTasks = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredTasks.slice(start, start + perPage);
  }, [filteredTasks, page]);

  // Task CRUD -----------------------------------------------------------------
  const openAssign = (task = null) => {
    setEditingTask(task);
    if (task) setNewTask({ title: task.title, description: task.description || "", assignee: task.assignee || "", dueDate: task.dueDate || "" });
    else setNewTask({ title: "", description: "", assignee: "", dueDate: "" });
    setAssignOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    // basic validation
    if (!newTask.title.trim()) return addToast("Title is required", "error");
    try {
      if (editingTask) {
        // Update
        const res = await api.put(`/manager/tasks/${editingTask.id}`, newTask);
        setTasks((s) => s.map((t) => (t.id === editingTask.id ? res.data : t)));
        addToast("Task updated");
      } else {
        const res = await api.post(`/manager/tasks`, newTask);
        setTasks((s) => [res.data, ...s]);
        addToast("Task created");
      }
      setAssignOpen(false);
    } catch (err) {
      console.error(err);
      addToast("Failed to save task", "error");
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm("Are you sure to delete this task?")) return;
    try {
      await api.delete(`/manager/tasks/${id}`);
      setTasks((s) => s.filter((t) => t.id !== id));
      addToast("Task deleted");
    } catch (err) {
      console.error(err);
      addToast("Failed to delete", "error");
    }
  };

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === "Completed" ? "Pending" : "Completed";
    try {
      const res = await api.patch(`/manager/tasks/${task.id}/status`, { status: newStatus });
      setTasks((s) => s.map((t) => (t.id === task.id ? res.data : t)));
      addToast("Status updated");
    } catch (err) {
      console.error(err);
      addToast("Failed to update status", "error");
    }
  };

  // Requests handlers
  const handleRequestAction = async (reqId, action) => {
    try {
      const res = await api.post(`/manager/requests/${reqId}/action`, { action });
      setRequests((s) => s.map((r) => (r.id === reqId ? res.data : r)));
      addToast(`Request ${action}`);
    } catch (err) {
      console.error(err);
      addToast("Failed to update request", "error");
    }
  };

  // Messages - quick reply example
  const handleReply = async (msgId, replyText) => {
    try {
      const res = await api.post(`/manager/messages/${msgId}/reply`, { content: replyText });
      // optimistic: mark as replied locally
      setMessages((s) => s.map((m) => (m.id === msgId ? { ...m, replied: true } : m)));
      addToast("Replied");
      return res.data;
    } catch (err) {
      console.error(err);
      addToast("Failed to send reply", "error");
    }
  };

  // UI helpers
  const themeClasses = darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900";

  return (
    <div className={`flex min-h-screen transition ${themeClasses}`}>
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Sidebar */}
      <aside className={`w-72 ${darkMode ? "bg-gray-800" : "bg-white shadow-md"} text-gray-900 p-6 flex flex-col`}> 
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">👨‍💼 Manager Panel</h2>
          <button
            onClick={() => setDarkMode((s) => !s)}
            className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            aria-label="Toggle theme"
          >
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>
        </div>

        <nav className="flex-1 space-y-4">
          {[
            { label: "Admin", icon: <FiUsers />, items: [
              { key: "dashboard", label: "Dashboard", icon: <FiHome /> },
              { key: "team", label: "Team Members", icon: <FiUsers /> },
            ]},
            { label: "Developer", icon: <FiClipboard />, items: [
              { key: "assign", label: "Assign Tasks", icon: <FiClipboard /> },
              { key: "reports", label: "Reports", icon: <FiBarChart2 /> },
            ]},
            { label: "Communication", icon: <FiMessageSquare />, items: [
              { key: "messages", label: "Messages", icon: <FiMessageSquare /> },
              { key: "requests", label: "Requests", icon: <FiGitPullRequest /> },
            ]},
          ].map((section) => (
            <div key={section.label}>
              <button
                onClick={() => setActiveMenu(activeMenu === section.label ? null : section.label)}
                className="w-full flex justify-between items-center px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                <span className="flex items-center gap-2">
                  {section.icon} {section.label}
                </span>
                <FiChevronDown className={`transform transition ${activeMenu === section.label ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {activeMenu === section.label && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="pl-6 mt-2 space-y-2">
                    {section.items.map((item) => (
                      <button key={item.key} onClick={() => setActiveTab(item.key)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${activeTab === item.key ? "bg-indigo-600 text-white" : "hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
                        {item.icon} {item.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <div className="mt-6 flex gap-2">
          <button onClick={() => openAssign(null)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"><FiPlus/> New Task</button>
        </div>

        <button onClick={logout} className="mt-6 flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-white">
          <FiLogOut /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <DashboardPanel date={date} tasks={tasks} team={team} chartData={chartData} setDate={setDate} />
          )}

          {activeTab === "team" && (
            <TeamMembersPanel team={team} searchQuery={searchQuery} setSearchQuery={setSearchQuery} refresh={fetchAll} />
          )}

          {activeTab === "assign" && (
            <AssignPanel openAssign={openAssign} />
          )}

          {activeTab === "messages" && (
            <MessagesPanel messages={messages} searchQuery={searchQuery} setSearchQuery={setSearchQuery} onReply={handleReply} />
          )}

          {activeTab === "requests" && (
            <RequestsPanel requests={requests} onAction={handleRequestAction} />
          )}

          {activeTab === "reports" && (
            <ReportsPanel tasks={tasks} taskFilter={taskFilter} setTaskFilter={setTaskFilter} />
          )}
        </AnimatePresence>

        {/* Tasks list + controls (shown on every main page footer area) */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center border rounded-lg px-2">
                <FiSearch className="text-gray-500" />
                <input
                  type="text"
                  placeholder="Search tasks or assignees..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="ml-2 outline-none p-1 bg-transparent"
                />
              </div>

              <div className="flex items-center gap-2">
                <FiFilter />
                <select value={taskFilter} onChange={(e) => { setTaskFilter(e.target.value); setPage(1); }} className="border p-2 rounded-lg">
                  <option>All</option>
                  <option>Completed</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                </select>
              </div>
            </div>

            <div>
              <span className="text-sm text-gray-500">Total Tasks: {filteredTasks.length}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedTasks.map((task) => (
              <motion.div key={task.id} whileHover={{ scale: 1.02 }} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{task.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-300">{task.description}</p>
                    <p className="text-xs mt-2 text-gray-400">Assignee: {task.assigneeName || "Unassigned"}</p>
                    <p className="text-xs text-gray-400">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${task.status === "Completed" ? "bg-green-100 text-green-700" : task.status === "In Progress" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700"}`}>{task.status}</span>
                    <div className="flex gap-2">
                      <button onClick={() => toggleTaskStatus(task)} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"><FiCheckCircle/></button>
                      <button onClick={() => openAssign(task)} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"><FiEdit/></button>
                      <button onClick={() => handleDeleteTask(task.id)} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"><FiTrash2/></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination controls */}
          <div className="mt-6 flex justify-between items-center">
            <div>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded border mr-2">Prev</button>
              <button onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded border">Next</button>
            </div>
            <div className="text-sm text-gray-500">Page {page}</div>
          </div>
        </div>

      </main>

      {/* Assign Modal */}
      <Modal open={assignOpen} onClose={() => { setAssignOpen(false); setEditingTask(null); }} title={editingTask ? "Edit Task" : "Create Task"}>
        <form onSubmit={handleAssignSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">Title</label>
            <input value={newTask.title} onChange={(e) => setNewTask((s) => ({ ...s, title: e.target.value }))} className="w-full border p-2 rounded" />
          </div>

          <div>
            <label className="block text-sm">Description</label>
            <textarea value={newTask.description} onChange={(e) => setNewTask((s) => ({ ...s, description: e.target.value }))} className="w-full border p-2 rounded" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm">Assignee</label>
              <select value={newTask.assignee} onChange={(e) => setNewTask((s) => ({ ...s, assignee: e.target.value }))} className="w-full border p-2 rounded">
                <option value="">Unassigned</option>
                {team.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-sm">Due Date</label>
              <input type="date" value={newTask.dueDate} onChange={(e) => setNewTask((s) => ({ ...s, dueDate: e.target.value }))} className="w-full border p-2 rounded" />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setAssignOpen(false); setEditingTask(null); }} className="px-4 py-2 rounded border">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded bg-indigo-600 text-white">{editingTask ? "Save" : "Create"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ----------------------------- Sub-panels -------------------------------------
function DashboardPanel({ date, tasks, team, chartData, setDate }) {
  return (
    <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h1 className="text-2xl font-bold">📊 Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><FiCalendar/> Calendar</h2>
          <Calendar value={date} onChange={setDate} />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2 className="font-semibold mb-2">👥 Team Members</h2>
          <p className="text-4xl font-bold text-indigo-600">{team.length}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
          <h2 className="font-semibold mb-2">🧾 Task Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

function TeamMembersPanel({ team, searchQuery, setSearchQuery, refresh }) {
  const filtered = team.filter((m) => m.name.toLowerCase().includes(searchQuery.toLowerCase()));
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">👥 Team Members</h2>
        <div className="flex items-center border rounded-lg px-2">
          <FiSearch className="text-gray-500" />
          <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="ml-2 outline-none p-1 bg-transparent" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((member) => (
          <motion.div key={member.id} whileHover={{ scale: 1.03 }} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
            <h3 className="font-semibold text-lg">{member.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-300">Role: {member.role}</p>
            <p className="text-sm text-gray-500 dark:text-gray-300">Tasks: {member.taskCount || 0}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AssignPanel({ openAssign }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📝 Assign Tasks</h2>
      <p className="mb-4 text-sm text-gray-500">Use the "New Task" button in the sidebar to create tasks. Click on a task card to edit.</p>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow max-w-2xl">
        <p className="text-sm">Quick actions</p>
        <div className="mt-4 flex gap-2">
          <button onClick={() => openAssign(null)} className="bg-indigo-600 text-white px-4 py-2 rounded">Create Task</button>
        </div>
      </div>
    </div>
  );
}

function MessagesPanel({ messages, searchQuery, setSearchQuery, onReply }) {
  const filtered = messages.filter((m) => m.subject.toLowerCase().includes(searchQuery.toLowerCase()));
  const [replyOpenFor, setReplyOpenFor] = useState(null);
  const [replyText, setReplyText] = useState("");

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">💬 Messages</h2>
        <div className="flex items-center border rounded-lg px-2">
          <FiSearch className="text-gray-500" />
          <input type="text" placeholder="Search messages..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="ml-2 outline-none p-1 bg-transparent" />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((msg) => (
          <div key={msg.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold">{msg.subject}</p>
                <p className="text-gray-700 dark:text-gray-300">{msg.content}</p>
                <span className="text-sm text-gray-500">From: {msg.senderName}</span>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => setReplyOpenFor(msg.id)} className="px-3 py-1 rounded border">Reply</button>
              </div>
            </div>

            <AnimatePresence>
              {replyOpenFor === msg.id && (
                <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3" onSubmit={async (e) => { e.preventDefault(); await onReply(msg.id, replyText); setReplyText(""); setReplyOpenFor(null); }}>
                  <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} className="w-full border p-2 rounded mb-2" placeholder="Write reply..." />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setReplyOpenFor(null)} className="px-3 py-1 rounded border">Cancel</button>
                    <button type="submit" className="px-3 py-1 rounded bg-indigo-600 text-white">Send</button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

          </div>
        ))}
      </div>
    </div>
  );
}

function RequestsPanel({ requests, onAction }) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📩 Requests</h2>
      <div className="space-y-3">
        {requests.map((req) => (
          <div key={req.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
            <p className="font-semibold">{req.type} Request</p>
            <p className="text-gray-700 dark:text-gray-300">{req.reason}</p>
            <p className="text-sm text-gray-500">Status: {req.status}</p>
            <div className="mt-2 flex gap-2">
              <button onClick={() => onAction(req.id, "approve")} className="px-3 py-1 rounded bg-green-600 text-white">Approve</button>
              <button onClick={() => onAction(req.id, "deny")} className="px-3 py-1 rounded border">Deny</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportsPanel({ tasks, taskFilter, setTaskFilter }) {
  const filteredTasks = taskFilter === "All" ? tasks : tasks.filter((t) => t.status === taskFilter);
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">📈 Reports</h2>
        <div className="flex items-center gap-2">
          <FiFilter />
          <select value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)} className="border p-2 rounded-lg">
            <option>All</option>
            <option>Completed</option>
            <option>Pending</option>
            <option>In Progress</option>
          </select>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <p>Total tasks: {filteredTasks.length}</p>
      </div>
    </div>
  );
}
