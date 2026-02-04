// ManagerDashboard.jsx
import React, { useState, useEffect, useContext, useMemo, useRef } from "react";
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
  FiSend,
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";

// ------------------------------------------------------------------
// CONFIG
// ------------------------------------------------------------------
const SOCKET_URL = "http://localhost:5000"; // backend socket URL
const THEME = {
  bg: "bg-gray-50",
  card: "bg-white",
  mutedText: "text-gray-500",
  accent: "text-sky-600",
  accentBg: "bg-sky-50",
  darkCard: "dark:bg-gray-900",
  lightBlack: "text-gray-800",
};

// ------------------------------------------------------------------
// Small UI helpers
// ------------------------------------------------------------------
function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed right-6 top-6 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`px-4 py-2 rounded-2xl shadow-lg text-sm ${t.type === "error" ? "bg-red-600 text-white" : "bg-white text-gray-900"}`}
            onClick={() => removeToast(t.id)}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function SmallBadge({ children, color = "bg-gray-100 text-gray-800" }) {
  return <span className={`px-2 py-1 rounded-full text-xs ${color}`}>{children}</span>;
}

// ------------------------------------------------------------------
// Main component (export default)
// ------------------------------------------------------------------
export default function ManagerDashboard() {
  const { logout, user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("app:theme") === "dark");

  const [date, setDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("All");

  // assign modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", description: "", assignee: "", dueDate: "" });

  // messaging
  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgRecipientType, setMsgRecipientType] = useState("developer"); // developer | admin | user (id)
  const [msgRecipientId, setMsgRecipientId] = useState("");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgContent, setMsgContent] = useState("");

  // activity feed
  const [activity, setActivity] = useState([]);

  // UI toasts
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((s) => [...s, { id, message, type }]);
    setTimeout(() => setToasts((s) => s.filter((t) => t.id !== id)), 6000);
  };
  const removeToast = (id) => setToasts((s) => s.filter((t) => t.id !== id));

  const queryClient = useQueryClient();
  const socketRef = useRef(null);

  // -------------------------
  // QUERIES
  // -------------------------
  const { data: team = [] } = useQuery({
    queryKey: ["team"],
    queryFn: async () => (await api.get("/manager/team")).data,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => (await api.get("/manager/tasks")).data,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => (await api.get("/manager/messages")).data,
  });

  const { data: requests = [] } = useQuery({
    queryKey: ["requests"],
    queryFn: async () => (await api.get("/manager/requests")).data,
  });

  // -------------------------
  // MUTATIONS (v5 object API)
  // -------------------------
  const createTaskMutation = useMutation({
    mutationFn: (payload) => api.post("/manager/tasks", payload).then(r => r.data),
    onMutate: async (newTaskPayload) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueryData({ queryKey: ["tasks"] }) || [];
      const optimistic = [{ id: `temp-${Date.now()}`, ...newTaskPayload }, ...previous];
      queryClient.setQueryData({ queryKey: ["tasks"] }, optimistic);
      return { previous };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, context.previous);
      addToast("Failed to create task", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      addToast("Task created");
      // emit socket event so others get it
      socketRef.current?.emit("taskCreated", data);
      setActivity((a) => [{ id: Date.now(), text: `Created task "${data.title}"` }, ...a].slice(0, 50));
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, payload }) => api.put(`/manager/tasks/${id}`, payload).then(r => r.data),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueryData({ queryKey: ["tasks"] }) || [];
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => old.map(t => t.id === id ? { ...t, ...payload } : t));
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, context.previous);
      addToast("Failed to update", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      addToast("Task updated");
      socketRef.current?.emit("taskUpdated", data);
      setActivity((a) => [{ id: Date.now(), text: `Updated task "${data.title}"` }, ...a].slice(0, 50));
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id) => api.delete(`/manager/tasks/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueryData({ queryKey: ["tasks"] }) || [];
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => old.filter(t => t.id !== id));
      return { previous };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, context.previous);
      addToast("Failed to delete", "error");
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      addToast("Task deleted");
      socketRef.current?.emit("taskDeleted", { id });
      setActivity((a) => [{ id: Date.now(), text: `Deleted task` }, ...a].slice(0, 50));
    },
  });

  const patchStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/manager/tasks/${id}/status`, { status }).then(r => r.data),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueryData({ queryKey: ["tasks"] }) || [];
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => old.map(t => t.id === id ? { ...t, status } : t));
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, context.previous);
      addToast("Status update failed", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      socketRef.current?.emit("taskUpdated", data);
      setActivity((a) => [{ id: Date.now(), text: `Changed status of "${data.title}" to ${data.status}` }, ...a].slice(0, 50));
    },
  });

  // request action mutation (approve/decline/pending)
  const requestActionMutation = useMutation({
    mutationFn: ({ id, action }) => api.post(`/manager/requests/${id}/action`, { action }).then(r => r.data),
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries({ queryKey: ["requests"] });
      const previous = queryClient.getQueryData({ queryKey: ["requests"] }) || [];
      queryClient.setQueryData({ queryKey: ["requests"] }, (old = []) => old.map(r => r.id === id ? { ...r, status: action } : r));
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData({ queryKey: ["requests"] }, context.previous);
      addToast("Failed to update request", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      addToast(`Request ${data.status}`);
      socketRef.current?.emit("requestUpdated", data);
      setActivity((a) => [{ id: Date.now(), text: `Request ${data.id} → ${data.status}` }, ...a].slice(0, 50));
    },
  });

  // messaging mutation
  const sendMessageMutation = useMutation({
    mutationFn: (payload) => api.post("/manager/messages", payload).then(r => r.data),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ["messages"] });
      const previous = queryClient.getQueryData({ queryKey: ["messages"] }) || [];
      const optimistic = [{ id: `temp-${Date.now()}`, ...payload, senderName: user?.name || "Manager", createdAt: new Date().toISOString() }, ...previous];
      queryClient.setQueryData({ queryKey: ["messages"] }, optimistic);
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData({ queryKey: ["messages"] }, context.previous);
      addToast("Failed to send message", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      addToast("Message sent");
      socketRef.current?.emit("newMessage", data);
      setActivity((a) => [{ id: Date.now(), text: `Sent message: "${data.subject}"` }, ...a].slice(0, 50));
      // reset composer
      setMsgSubject("");
      setMsgContent("");
      setMsgModalOpen(false);
    },
  });

  const replyMessageMutation = useMutation({
    mutationFn: ({ id, content }) => api.post(`/manager/messages/${id}/reply`, { content }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      addToast("Replied");
    },
    onError: () => addToast("Reply failed", "error"),
  });

  // -------------------------
  // SOCKET.IO realtime setup
  // -------------------------
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => addToast("Connected to realtime server"));
    socket.on("taskCreated", (task) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => [task, ...old.filter(t => t.id !== task.id)]);
      addToast(`New task: ${task.title}`);
      setActivity((a) => [{ id: Date.now(), text: `Realtime: new task "${task.title}"` }, ...a].slice(0, 50));
    });
    socket.on("taskUpdated", (task) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => old.map(t => t.id === task.id ? task : t));
      addToast(`Task updated: ${task.title}`);
    });
    socket.on("taskDeleted", ({ id }) => {
      queryClient.setQueryData({ queryKey: ["tasks"] }, (old = []) => old.filter(t => t.id !== id));
      addToast(`Task deleted`);
    });
    socket.on("newMessage", (msg) => {
      queryClient.setQueryData({ queryKey: ["messages"] }, (old = []) => [msg, ...old.filter(m => m.id !== msg.id)]);
      addToast(`New message from ${msg.senderName}`);
      setActivity((a) => [{ id: Date.now(), text: `Realtime: new message from ${msg.senderName}` }, ...a].slice(0, 50));
    });
    socket.on("requestUpdated", (req) => {
      queryClient.setQueryData({ queryKey: ["requests"] }, (old = []) => old.map(r => r.id === req.id ? req : r));
      addToast(`Request ${req.type} updated`);
    });
    socket.on("disconnect", () => addToast("Realtime disconnected", "error"));

    return () => socket.disconnect();
  }, [queryClient]);

  // -------------------------
  // Derived data
  // -------------------------
  const chartData = useMemo(() => [
    { name: "Completed", value: (tasks || []).filter(t => t.status === "Completed").length },
    { name: "Pending", value: (tasks || []).filter(t => t.status === "Pending").length },
    { name: "In Progress", value: (tasks || []).filter(t => t.status === "In Progress").length },
  ], [tasks]);

  const filteredTasks = useMemo(() => {
    let data = tasks || [];
    if (taskFilter !== "All") data = data.filter(t => t.status === taskFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(t => t.title.toLowerCase().includes(q) || (t.assigneeName || "").toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q));
    }
    return data;
  }, [tasks, taskFilter, searchQuery]);

  // -------------------------
  // UI actions
  // -------------------------
  const openAssign = (task = null) => {
    setEditingTask(task);
    if (task) setNewTask({ title: task.title, description: task.description || "", assignee: task.assignee || "", dueDate: task.dueDate || "" });
    else setNewTask({ title: "", description: "", assignee: "", dueDate: "" });
    setAssignOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return addToast("Title required", "error");
    try {
      if (editingTask) {
        await updateTaskMutation.mutateAsync({ id: editingTask.id, payload: newTask });
      } else {
        await createTaskMutation.mutateAsync(newTask);
      }
      setAssignOpen(false);
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = (id) => deleteTaskMutation.mutate(id);
  const toggleTaskStatus = (task) => patchStatusMutation.mutate({ id: task.id, status: task.status === "Completed" ? "Pending" : "Completed" });

  const handleRequestAction = (id, action) => {
    requestActionMutation.mutate({ id, action });
  };

  const openMessageModal = (recipientType = "developer", recipientId = "") => {
    setMsgRecipientType(recipientType);
    setMsgRecipientId(recipientId);
    setMsgModalOpen(true);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgSubject.trim() || !msgContent.trim()) return addToast("Subject and message required", "error");
    const payload = {
      subject: msgSubject,
      content: msgContent,
      recipientType: msgRecipientType, // 'developer' | 'admin' | 'user'
      recipientId: msgRecipientId, // optional: specific user id
      senderId: user?.id,
    };
    sendMessageMutation.mutate(payload);
  };

  const handleReply = (id, content) => replyMessageMutation.mutate({ id, content });

  useEffect(() => { localStorage.setItem("app:theme", darkMode ? "dark" : "light"); }, [darkMode]);

  // -------------------------
  // Render
  // -------------------------
  return (
    <div className={`${THEME.bg} min-h-screen text-gray-800`}>
      <Toast toasts={toasts} removeToast={removeToast} />

      <div className="max-w-screen-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 flex items-center justify-center shadow text-sky-700 text-lg font-bold">MP</div>
            <div>
              <h1 className="text-2xl font-semibold leading-tight">Manager Dashboard</h1>
              <p className="text-sm text-gray-500">Light gray / light black / light blue theme</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-3 bg-white px-3 py-2 rounded-2xl shadow-sm border border-gray-200">
              <FiSearch className="text-gray-400" />
              <input className="outline-none bg-transparent text-sm" placeholder="Search tasks, people..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>

            <button onClick={() => setDarkMode(s => !s)} className="p-2 rounded-2xl bg-white shadow">
              {darkMode ? <FiSun/> : <FiMoon/>}
            </button>

            <button onClick={logout} className="px-3 py-2 rounded-2xl bg-red-500 text-white shadow">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-3">
            <div className={`rounded-2xl p-4 ${THEME.card} shadow border border-gray-100`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Navigation</h3>
                <span className="text-xs text-gray-400">Quick</span>
              </div>

              {/* Sections */}
              <div className="space-y-3">
                <button onClick={() => setActiveTab("dashboard")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "dashboard" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiHome className="text-sky-600" /> Dashboard
                </button>

                <button onClick={() => setActiveTab("team")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "team" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiUsers className="text-sky-600" /> Team
                </button>

                <button onClick={() => setActiveTab("assign")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "assign" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiClipboard className="text-sky-600" /> Assign
                </button>

                <button onClick={() => setActiveTab("messages")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "messages" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiMessageSquare className="text-sky-600" /> Messages
                </button>

                <button onClick={() => setActiveTab("requests")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "requests" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiGitPullRequest className="text-sky-600" /> Requests
                </button>

                <button onClick={() => setActiveTab("reports")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "reports" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiBarChart2 className="text-sky-600" /> Reports
                </button>
              </div>

              <div className="mt-4">
                <button onClick={() => openAssign(null)} className="w-full px-4 py-2 rounded-2xl bg-sky-600 text-white shadow">New Task <FiPlus className="inline-block ml-2" /></button>
              </div>
            </div>

            {/* Activity Feed */}
            <div className={`mt-4 p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Activity</h4>
                <small className="text-xs text-gray-400">{activity.length}</small>
              </div>
              <div className="space-y-2 max-h-48 overflow-auto">
                {activity.length === 0 && <div className="text-sm text-gray-400">No recent activity</div>}
                {activity.map((a) => (
                  <div key={a.id} className="text-sm text-gray-600">{a.text}</div>
                ))}
              </div>
            </div>
          </aside>

          {/* Main */}
          <main className="col-span-12 lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === "dashboard" && (
                <motion.div key="dash" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Pending</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(tasks || []).filter(t => t.status === "Pending").length}</div>
                          <div className="text-xs text-gray-400">Pending Tasks</div>
                        </div>
                        <div className="text-3xl text-sky-600">⏳</div>
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Team</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(team || []).length}</div>
                          <div className="text-xs text-gray-400">Active Members</div>
                        </div>
                        <div className="text-3xl text-sky-500">👥</div>
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Completed</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(tasks || []).filter(t => t.status === "Completed").length}</div>
                          <div className="text-xs text-gray-400">Finished</div>
                        </div>
                        <div className="text-3xl text-blue-400">✅</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-4 rounded-2xl bg-white shadow border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">Task Overview</h3>
                      </div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#0ea5e9" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h3 className="font-semibold">Calendar</h3>
                      <div className="mt-3"><Calendar value={date} onChange={setDate} /></div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "team" && (
                <motion.div key="team" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Team Members</h3>
                      <div className="text-sm text-gray-400">{(team || []).length} total</div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {(team || []).map(m => (
                        <div key={m.id} className="p-3 rounded-xl bg-gray-50 shadow-sm flex items-center justify-between">
                          <div>
                            <div className="font-medium">{m.name}</div>
                            <div className="text-xs text-gray-500">{m.role}</div>
                          </div>
                          <div className="text-sm text-gray-400">{m.taskCount || 0} tasks</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "assign" && (
                <motion.div key="assign" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Assign Tasks</h3>
                      <button onClick={() => openAssign(null)} className="px-3 py-1 rounded-2xl bg-sky-600 text-white">New Task</button>
                    </div>

                    <div className="text-sm text-gray-500">Create tasks quickly and assign to team members.</div>
                  </div>
                </motion.div>
              )}

              {activeTab === "messages" && (
                <motion.div key="msgs" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Messages</h3>
                      <div className="flex items-center gap-2">
                        <div className="text-sm text-gray-400">{(messages || []).length}</div>
                        <button onClick={() => openMessageModal("developer", "")} className="px-3 py-1 rounded-2xl bg-sky-600 text-white flex items-center gap-2"><FiPlus/> New</button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {(messages || []).map(m => (
                        <div key={m.id} className="p-3 rounded-xl bg-gray-50 shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium">{m.subject}</div>
                              <div className="text-sm text-gray-600">{m.content}</div>
                              <div className="text-xs text-gray-400 mt-2">From: {m.senderName} • {new Date(m.createdAt).toLocaleString?.()}</div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <button onClick={() => openMessageModal("user", m.senderId)} className="text-sm px-2 py-1 rounded border">Reply</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "requests" && (
                <motion.div key="req" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Requests</h3>
                      <div className="text-sm text-gray-400">{(requests || []).length}</div>
                    </div>

                    <div className="space-y-3">
                      {(requests || []).map(r => (
                        <div key={r.id} className="p-3 rounded-xl bg-gray-50 shadow-sm flex justify-between items-start">
                          <div>
                            <div className="font-medium">{r.type}</div>
                            <div className="text-sm text-gray-600">{r.reason}</div>
                            <div className="text-xs text-gray-400 mt-2">Requested by: {r.requesterName}</div>
                          </div>

                          <div className="flex flex-col gap-2 items-end">
                            <SmallBadge color={r.status === "approved" ? "bg-green-100 text-green-700" : r.status === "declined" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}>
                              {r.status}
                            </SmallBadge>

                            <div className="flex gap-2">
                              <button onClick={() => handleRequestAction(r.id, "approved")} className="px-3 py-1 rounded-2xl bg-green-500 text-white">Approve</button>
                              <button onClick={() => handleRequestAction(r.id, "declined")} className="px-3 py-1 rounded-2xl bg-red-100 border text-red-600">Decline</button>
                              <button onClick={() => handleRequestAction(r.id, "pending")} className="px-3 py-1 rounded-2xl border">Pending</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "reports" && (
                <motion.div key="reports" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <h3 className="font-semibold mb-2">Reports</h3>
                    <div className="text-sm text-gray-500">Filter and export reports (coming soon).</div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>

            {/* Task list */}
            <div className="mt-6 p-4 rounded-2xl bg-white shadow border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-500">Tasks</div>
                  <div className="text-sm text-gray-400">Total {(filteredTasks || []).length}</div>
                </div>

                <div className="flex items-center gap-2">
                  <FiFilter className="text-gray-400" />
                  <select value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)} className="text-sm border rounded-xl px-3 py-1">
                    <option>All</option>
                    <option>Completed</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(filteredTasks || []).map(task => (
                  <div key={task.id} className="p-3 rounded-xl bg-gray-50 shadow-sm flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs text-gray-600">{task.description}</div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <SmallBadge color={task.status === 'Completed' ? 'bg-green-100 text-green-700' : task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}>
                          {task.status}
                        </SmallBadge>
                        <div className="flex gap-2">
                          <button onClick={() => toggleTaskStatus(task)} className="p-1 rounded hover:bg-gray-100"><FiCheckCircle /></button>
                          <button onClick={() => openAssign(task)} className="p-1 rounded hover:bg-gray-100"><FiEdit /></button>
                          <button onClick={() => handleDeleteTask(task.id)} className="p-1 rounded hover:bg-gray-100"><FiTrash2 /></button>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-gray-400 flex justify-between">
                      <div>Assignee: {task.assigneeName || 'Unassigned'}</div>
                      <div>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-400">Priority: {task.priority || 'Normal'}</div>
                      <div>
                        <button onClick={() => openMessageModal("user", task.assignee)} className="text-xs px-2 py-1 rounded border">Message</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </main>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {assignOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.98, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 6 }} className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{editingTask ? "Edit Task" : "Create Task"}</h3>
                <button onClick={() => { setAssignOpen(false); setEditingTask(null); }} className="p-2 rounded hover:bg-gray-100"><FiX /></button>
              </div>

              <form onSubmit={handleAssignSubmit} className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-500">Title</label>
                  <input value={newTask.title} onChange={(e) => setNewTask(s => ({ ...s, title: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1" />
                </div>

                <div>
                  <label className="block text-sm text-gray-500">Description</label>
                  <textarea value={newTask.description} onChange={(e) => setNewTask(s => ({ ...s, description: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-500">Assignee</label>
                    <select value={newTask.assignee} onChange={(e) => setNewTask(s => ({ ...s, assignee: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1">
                      <option value="">Unassigned</option>
                      {(team || []).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-500">Due Date</label>
                    <input type="date" value={newTask.dueDate} onChange={(e) => setNewTask(s => ({ ...s, dueDate: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1" />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => { setAssignOpen(false); setEditingTask(null); }} className="px-4 py-2 rounded-2xl border">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded-2xl bg-sky-600 text-white">{editingTask ? "Save" : "Create"}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Modal */}
      <AnimatePresence>
        {msgModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.98, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 6 }} className="w-full max-w-xl bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Send Message</h3>
                <button onClick={() => setMsgModalOpen(false)} className="p-2 rounded hover:bg-gray-100"><FiX /></button>
              </div>

              <form onSubmit={handleSendMessage} className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-500">To</label>
                  <div className="flex gap-2 mt-1">
                    <select value={msgRecipientType} onChange={(e) => setMsgRecipientType(e.target.value)} className="border rounded-xl px-3 py-2">
                      <option value="developer">Developers</option>
                      <option value="admin">Admins</option>
                      <option value="user">Specific user</option>
                    </select>
                    {msgRecipientType === "user" && (
                      <select value={msgRecipientId} onChange={(e) => setMsgRecipientId(e.target.value)} className="border rounded-xl px-3 py-2">
                        <option value="">Choose user</option>
                        {(team || []).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                      </select>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-500">Subject</label>
                  <input value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} className="w-full border rounded-xl px-3 py-2 mt-1" />
                </div>

                <div>
                  <label className="block text-sm text-gray-500">Message</label>
                  <textarea value={msgContent} onChange={(e) => setMsgContent(e.target.value)} className="w-full border rounded-xl px-3 py-2 mt-1" rows={4} />
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setMsgModalOpen(false)} className="px-4 py-2 rounded-2xl border">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded-2xl bg-sky-600 text-white flex items-center gap-2"><FiSend/> Send</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
