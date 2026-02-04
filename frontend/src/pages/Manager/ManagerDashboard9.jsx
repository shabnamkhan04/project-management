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
  FiAlertTriangle,
  FiLock,
  FiDownload,
  FiUpload,
  FiRepeat,
  FiBell,
  FiSliders,
  FiActivity,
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
  LineChart,
  Line,
  Legend,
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

// Simple placeholder Gantt component (replace with real lib later)
function SimpleGantt({ projects }) {
  return (
    <div className="space-y-2">
      {projects.slice(0, 5).map((p) => (
        <div key={p.id} className="p-2 bg-gray-50 rounded-md border">
          <div className="flex justify-between text-sm">
            <div className="font-medium">{p.title}</div>
            <div className="text-xs text-gray-400">{p.status}</div>
          </div>
          <div className="h-2 mt-2 w-full bg-gray-200 rounded-full overflow-hidden">
            <div style={{ width: `${p.progress || 30}%` }} className="h-full rounded-full bg-sky-500" />
          </div>
        </div>
      ))}
      {projects.length === 0 && <div className="text-sm text-gray-400">No projects to show</div>}
    </div>
  );
}

// ------------------------------------------------------------------
// Main component
// ------------------------------------------------------------------
export default function ManagerDashboard() {
  const { logout, user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard"); // tabs: dashboard, projects, reports, users, system
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("app:theme") === "dark");

  const [date, setDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("All");

  // assign modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", description: "", assignee: "", dueDate: "" });

  // messaging / announcements
  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgRecipientType, setMsgRecipientType] = useState("developer"); // developer | admin | user
  const [msgRecipientId, setMsgRecipientId] = useState("");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgContent, setMsgContent] = useState("");

  const [announceModalOpen, setAnnounceModalOpen] = useState(false);
  const [announcement, setAnnouncement] = useState({ title: "", content: "", audience: "all" });

  // discussions
  const [discussionReply, setDiscussionReply] = useState("");

  // activity / notifications
  const [activity, setActivity] = useState([]);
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
  // QUERIES (extended)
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

  const { data: announcements = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => (await api.get("/manager/announcements")).data,
  });

  const { data: discussions = [] } = useQuery({
    queryKey: ["discussions"],
    queryFn: async () => (await api.get("/manager/discussions")).data,
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/manager/notifications")).data,
  });

  // projects endpoint (distinct from tasks if needed)
  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await api.get("/manager/projects")).data,
  });

  // servers / system monitoring
  const { data: servers = [] } = useQuery({
    queryKey: ["servers"],
    queryFn: async () => (await api.get("/manager/servers")).data,
  });

  // users for admin management
  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/manager/users")).data,
  });

  // -------------------------
  // MUTATIONS (v5 object API) - extended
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

  // announcements
  const createAnnouncementMutation = useMutation({
    mutationFn: (payload) => api.post("/manager/announcements", payload).then(r => r.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      addToast("Announcement posted");
      socketRef.current?.emit("announcementCreated", data);
      setAnnouncement({ title: "", content: "", audience: "all" });
      setAnnounceModalOpen(false);
    },
    onError: () => addToast("Failed to create announcement", "error"),
  });

  // discussions reply
  const replyDiscussionMutation = useMutation({
    mutationFn: ({ id, content }) => api.post(`/manager/discussions/${id}/reply`, { content }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discussions"] });
      addToast("Replied to discussion");
      setDiscussionReply("");
    },
    onError: () => addToast("Reply failed", "error"),
  });

  // reassign developer / add remark
  const reassignMutation = useMutation({
    mutationFn: ({ taskId, newAssignee }) => api.post(`/manager/tasks/${taskId}/reassign`, { assignee: newAssignee }).then(r => r.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      addToast("Task reassigned");
      socketRef.current?.emit("taskUpdated", data);
    },
    onError: () => addToast("Reassign failed", "error"),
  });

  const addRemarkMutation = useMutation({
    mutationFn: ({ taskId, remark }) => api.post(`/manager/tasks/${taskId}/remark`, { remark }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      addToast("Remark added");
    },
    onError: () => addToast("Add remark failed", "error"),
  });

  // user management
  const createUserMutation = useMutation({
    mutationFn: (payload) => api.post("/manager/users", payload).then(r => r.data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); addToast("User created"); },
    onError: () => addToast("Create user failed", "error"),
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: ({ id, role }) => api.patch(`/manager/users/${id}/role`, { role }).then(r => r.data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); addToast("Role updated"); },
    onError: () => addToast("Update role failed", "error"),
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id) => api.delete(`/manager/users/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); addToast("User removed"); },
    onError: () => addToast("Remove user failed", "error"),
  });

  // server controls (placeholder actions)
  const triggerBackupMutation = useMutation({
    mutationFn: (id) => api.post(`/manager/servers/${id}/backup`).then(r => r.data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["servers"] }); addToast("Backup triggered"); },
    onError: () => addToast("Backup failed", "error"),
  });

  const deployMutation = useMutation({
    mutationFn: (id) => api.post(`/manager/servers/${id}/deploy`).then(r => r.data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["servers"] }); addToast("Deployment started"); },
    onError: () => addToast("Deployment failed", "error"),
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
    socket.on("announcementCreated", (ann) => {
      queryClient.setQueryData({ queryKey: ["announcements"] }, (old = []) => [ann, ...old.filter(a => a.id !== ann.id)]);
      addToast(`Announcement posted: ${ann.title}`);
      setActivity((a) => [{ id: Date.now(), text: `Announcement: ${ann.title}` }, ...a].slice(0, 50));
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

  const devPerfData = useMemo(() => {
    // sample line chart data for dev performance (replace with real)
    return [
      { name: "Week 1", value: 60 },
      { name: "Week 2", value: 72 },
      { name: "Week 3", value: 85 },
      { name: "Week 4", value: 78 },
    ];
  }, []);

  const uptimeChartData = useMemo(() => [
    { name: "Day 1", value: 99.9 },
    { name: "Day 2", value: 99.95 },
    { name: "Day 3", value: 99.8 },
    { name: "Day 4", value: 99.99 },
  ], []);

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

  const postAnnouncement = (e) => {
    e.preventDefault();
    if (!announcement.title.trim() || !announcement.content.trim()) return addToast("Title & content required", "error");
    createAnnouncementMutation.mutate(announcement);
  };

  const replyDiscussion = (id) => {
    if (!discussionReply.trim()) return addToast("Reply required", "error");
    replyDiscussionMutation.mutate({ id, content: discussionReply });
  };

  const handleReassign = (taskId, newAssignee) => reassignMutation.mutate({ taskId, newAssignee });
  const handleAddRemark = (taskId, remark) => addRemarkMutation.mutate({ taskId, remark });

  const handleCreateUser = (payload) => createUserMutation.mutate(payload);
  const handleUpdateUserRole = (id, role) => updateUserRoleMutation.mutate({ id, role });
  const handleDeleteUser = (id) => deleteUserMutation.mutate(id);

  const triggerBackup = (id) => triggerBackupMutation.mutate(id);
  const triggerDeploy = (id) => deployMutation.mutate(id);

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

                <button onClick={() => setActiveTab("projects")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "projects" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiClipboard className="text-sky-600" /> Projects
                </button>

                <button onClick={() => setActiveTab("reports")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "reports" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiBarChart2 className="text-sky-600" /> Reports
                </button>

                <button onClick={() => setActiveTab("users")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "users" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiUsers className="text-sky-600" /> Users
                </button>

                <button onClick={() => setActiveTab("system")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "system" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiSliders className="text-sky-600" /> System
                </button>

                <button onClick={() => setActiveTab("messages")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "messages" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiMessageSquare className="text-sky-600" /> Messages
                </button>

                <button onClick={() => setActiveTab("requests")} className={`w-full text-left px-3 py-2 rounded-lg ${activeTab === "requests" ? "bg-sky-50" : "hover:bg-gray-100"} flex items-center gap-3`}>
                  <FiGitPullRequest className="text-sky-600" /> Requests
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
                  {/* Top overview widgets */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Developer Oversight */}
                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Developer Oversight</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(team || []).filter(t => t.role === "Developer").length}</div>
                          <div className="text-xs text-gray-400">Active Developers</div>
                        </div>
                        <div className="text-3xl text-sky-600">🧑‍💻</div>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">Task progress & performance</div>
                    </div>

                    {/* Admin Coordination */}
                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Admin Coordination</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(requests || []).filter(r => r.status === "pending" || r.status === "Pending").length}</div>
                          <div className="text-xs text-gray-400">Pending Approvals</div>
                        </div>
                        <div className="text-3xl text-sky-500">🧰</div>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">Access requests & system alerts</div>
                    </div>

                    {/* Project Supervision */}
                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Project Supervision</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(projects || []).length || (tasks || []).length}</div>
                          <div className="text-xs text-gray-400">Active Projects</div>
                        </div>
                        <div className="text-3xl text-blue-400">📊</div>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">Deadlines & progress</div>
                    </div>

                    {/* Security & Compliance */}
                    <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                      <h4 className="text-sm text-gray-500">Security & Compliance</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          {/* This is a placeholder: integrate real checks */}
                          <div className="text-xl font-semibold">OK</div>
                          <div className="text-xs text-gray-400">System Health</div>
                        </div>
                        <div className="text-3xl text-green-500">🔐</div>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">Backups, checks, threats</div>
                    </div>
                  </div>

                  {/* Charts + Calendar + Communication Hub */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-4 rounded-2xl bg-white shadow border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">Task Overview</h3>
                        <div className="text-sm text-gray-400">Last 30 days</div>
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

                  {/* Communication Hub */}
                  <div className="p-4 rounded-2xl bg-white shadow border border-gray-100">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold">Communication Hub</h3>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setAnnounceModalOpen(true)} className="px-3 py-1 rounded-2xl bg-sky-600 text-white flex items-center gap-2"><FiSend/> Send Announcement</button>
                        <button onClick={() => openMessageModal("developer", "")} className="px-3 py-1 rounded-2xl border flex items-center gap-2"><FiMessageSquare/> Message</button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="p-3 bg-gray-50 rounded-xl shadow-sm">
                        <div className="font-semibold mb-1">🗣 Send Announcement</div>
                        <div className="text-xs text-gray-500">Broadcast maintenance, meetings, or alerts to chosen audience.</div>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-xl shadow-sm">
                        <div className="font-semibold mb-1">💬 Admin Discussions</div>
                        <div className="text-xs text-gray-500">Approval threads, issue tracking and admin conversations.</div>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-xl shadow-sm">
                        <div className="font-semibold mb-1">🔔 Notifications Feed</div>
                        <div className="text-xs text-gray-500">Real-time updates for tasks, requests and system events.</div>
                      </div>
                    </div>
                  </div>

                  {/* Project Control Panel + Reports preview */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-4 rounded-2xl bg-white shadow border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">Project Control Panel</h3>
                        <div className="flex items-center gap-2">
                          <select className="text-sm border rounded-xl px-3 py-1" onChange={(e) => setTaskFilter(e.target.value)} value={taskFilter}>
                            <option>All</option>
                            <option>Completed</option>
                            <option>Pending</option>
                            <option>In Progress</option>
                            <option>Delayed</option>
                          </select>
                          <button onClick={() => setActiveTab("projects")} className="text-sky-600 text-sm">Open</button>
                        </div>
                      </div>

                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-gray-500 border-b">
                            <th className="text-left py-2">Project</th>
                            <th className="text-left py-2">Health</th>
                            <th className="text-left py-2">Due</th>
                            <th className="text-right py-2">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(projects || tasks || []).slice(0, 6).map((t) => {
                            const health = t.health || (t.status === "Completed" ? "On Track" : t.status === "In Progress" ? "At Risk" : "Critical");
                            return (
                              <tr key={t.id} className="border-b hover:bg-gray-50">
                                <td className="py-2">{t.title || t.name}</td>
                                <td className="py-2"><SmallBadge color={health === "On Track" ? "bg-green-100 text-green-700" : health === "At Risk" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>{health}</SmallBadge></td>
                                <td className="py-2">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</td>
                                <td className="py-2 text-right">
                                  <div className="flex gap-2 justify-end">
                                    <button onClick={() => handleRequestAction(t.id, "approved")} className="text-green-600 text-xs">✅ Approve</button>
                                    <button onClick={() => handleRequestAction(t.id, "declined")} className="text-red-600 text-xs">❌ Decline</button>
                                    <button onClick={() => handleRequestAction(t.id, "pending")} className="text-yellow-700 text-xs">⏳ Pending</button>
                                    <button onClick={() => openAssign(t)} className="text-sky-600 text-xs">🔁 Reassign</button>
                                    <button onClick={() => { const remark = prompt("Add remark:"); if (remark) handleAddRemark(t.id, remark); }} className="text-gray-600 text-xs">📝 Remark</button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      <div className="mt-4">
                        <h4 className="font-semibold text-sm mb-2">Gantt / Timeline (preview)</h4>
                        <SimpleGantt projects={projects && projects.length ? projects : tasks} />
                      </div>
                    </div>

                    {/* Reports preview */}
                    <div className="p-4 rounded-2xl bg-white shadow border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">Reports & Insights</h3>
                        <div className="flex items-center gap-2">
                          <button className="px-2 py-1 rounded-2xl border text-xs" onClick={() => alert("Export to CSV (placeholder)")}>CSV</button>
                          <button className="px-2 py-1 rounded-2xl bg-sky-600 text-white text-xs" onClick={() => alert("Export to PDF (placeholder)")}>PDF</button>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 space-y-3">
                        <div>
                          <div className="font-semibold text-xs">👨‍💻 Developer Performance</div>
                          <div className="text-xs text-gray-500">Completion & quality overview.</div>
                          <ResponsiveContainer width="100%" height={80}>
                            <LineChart data={devPerfData}>
                              <XAxis dataKey="name" hide />
                              <YAxis hide />
                              <Tooltip />
                              <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        <div>
                          <div className="font-semibold text-xs">🖥 System Uptime</div>
                          <div className="text-xs text-gray-500">Last 7 days</div>
                          <ResponsiveContainer width="100%" height={80}>
                            <LineChart data={uptimeChartData}>
                              <XAxis dataKey="name" hide />
                              <YAxis hide />
                              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        <div>
                          <div className="font-semibold text-xs">🧾 Admin Activity</div>
                          <div className="text-xs text-gray-500">Recent approvals & role changes.</div>
                        </div>

                        <div>
                          <div className="font-semibold text-xs">💾 Resource Usage</div>
                          <div className="text-xs text-gray-500">Server load & storage snapshots.</div>
                        </div>
                      </div>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* Projects tab (detailed) */}
              {activeTab === "projects" && (
                <motion.div key="projects" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Projects</h3>
                      <div className="flex items-center gap-2">
                        <input placeholder="Search project..." className="text-sm border rounded-xl px-3 py-1" onChange={(e) => setSearchQuery(e.target.value)} />
                        <select className="text-sm border rounded-xl px-3 py-1" onChange={(e) => setTaskFilter(e.target.value)} value={taskFilter}>
                          <option>All</option>
                          <option>Completed</option>
                          <option>Pending</option>
                          <option>In Progress</option>
                          <option>Delayed</option>
                        </select>
                      </div>
                    </div>

                    <div className="overflow-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-gray-500 border-b">
                            <th className="text-left py-2">Project</th>
                            <th className="text-left py-2">Owner</th>
                            <th className="text-left py-2">Status</th>
                            <th className="text-left py-2">Health</th>
                            <th className="text-left py-2">Progress</th>
                            <th className="text-right py-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(projects || []).map(p => (
                            <tr key={p.id} className="border-b hover:bg-gray-50">
                              <td className="py-2">{p.title}</td>
                              <td className="py-2">{p.ownerName || p.owner}</td>
                              <td className="py-2">{p.status}</td>
                              <td className="py-2"><SmallBadge color={p.health === "On Track" ? "bg-green-100 text-green-700" : p.health === "At Risk" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>{p.health}</SmallBadge></td>
                              <td className="py-2 w-48">
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div style={{ width: `${p.progress || 20}%` }} className="h-full rounded-full bg-sky-500" />
                                </div>
                              </td>
                              <td className="py-2 text-right">
                                <div className="flex gap-2 justify-end">
                                  <button onClick={() => handleRequestAction(p.id, "approved")} className="text-green-600 text-xs">Approve</button>
                                  <button onClick={() => handleRequestAction(p.id, "declined")} className="text-red-600 text-xs">Decline</button>
                                  <button onClick={() => { const id = prompt("Reassign to user id:"); if (id) handleReassign(p.id, id); }} className="text-sky-600 text-xs">Reassign</button>
                                  <button onClick={() => { const remark = prompt("Add remark:"); if (remark) handleAddRemark(p.id, remark); }} className="text-gray-600 text-xs">Remark</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-4">
                      <h4 className="font-semibold mb-2">Project Timeline</h4>
                      <SimpleGantt projects={projects} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Reports tab */}
              {activeTab === "reports" && (
                <motion.div key="reports" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Reports & Exports</h3>
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1 rounded-2xl border" onClick={() => alert("Export CSV placeholder")}><FiDownload/> CSV</button>
                        <button className="px-3 py-1 rounded-2xl bg-sky-600 text-white" onClick={() => alert("Export PDF placeholder")}><FiDownload/> PDF</button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold">Developer Performance</div>
                          <SmallBadge>Weekly</SmallBadge>
                        </div>
                        <ResponsiveContainer width="100%" height={160}>
                          <LineChart data={devPerfData}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Line dataKey="value" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold">System Uptime</div>
                          <SmallBadge>Last 7d</SmallBadge>
                        </div>
                        <ResponsiveContainer width="100%" height={160}>
                          <LineChart data={uptimeChartData}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Line dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="font-semibold mb-2">Admin Activity</div>
                        <div className="text-sm text-gray-500">Recent approvals, role changes & access logs.</div>
                      </div>

                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="font-semibold mb-2">Resource Usage</div>
                        <div className="text-sm text-gray-500">Server load: {(servers || []).length ? `${servers[0].cpu || 40}%` : "—"} | Storage: 72%</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Users tab */}
              {activeTab === "users" && (
                <motion.div key="users" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">User Access & Permissions</h3>
                      <button onClick={() => {
                        const name = prompt("Name:"); const email = prompt("Email:"); const role = prompt("Role (Developer/Admin/Tester/Client):");
                        if (name && email) handleCreateUser({ name, email, role });
                      }} className="px-3 py-1 rounded-2xl bg-sky-600 text-white"><FiPlus/> Add User</button>
                    </div>

                    <div className="overflow-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-gray-500 border-b">
                            <th className="text-left py-2">Name</th>
                            <th className="text-left py-2">Email</th>
                            <th className="text-left py-2">Role</th>
                            <th className="text-left py-2">Activity</th>
                            <th className="text-right py-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(users || []).map(u => (
                            <tr key={u.id} className="border-b hover:bg-gray-50">
                              <td className="py-2">{u.name}</td>
                              <td className="py-2">{u.email}</td>
                              <td className="py-2">{u.role}</td>
                              <td className="py-2 text-xs text-gray-500">{u.lastActive ? new Date(u.lastActive).toLocaleString() : "—"}</td>
                              <td className="py-2 text-right">
                                <div className="flex gap-2 justify-end">
                                  <button onClick={() => { const role = prompt("New role:", u.role); if (role) handleUpdateUserRole(u.id, role); }} className="text-sky-600 text-xs">Change Role</button>
                                  <button onClick={() => { if (confirm("Remove user?")) handleDeleteUser(u.id); }} className="text-red-600 text-xs">Remove</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* System tab */}
              {activeTab === "system" && (
                <motion.div key="system" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className={`p-4 rounded-2xl ${THEME.card} shadow border border-gray-100`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">System Management</h3>
                      <div className="text-sm text-gray-400">Servers & deployments</div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="font-semibold">Server Monitoring</div>
                          <SmallBadge>{(servers || []).length} hosts</SmallBadge>
                        </div>
                        <div className="space-y-3">
                          {(servers || []).map(s => (
                            <div key={s.id} className="p-3 rounded-lg bg-gray-50 flex items-center justify-between">
                              <div>
                                <div className="font-medium">{s.name}</div>
                                <div className="text-xs text-gray-500">CPU: {s.cpu}% • Mem: {s.memory}% • Uptime: {s.uptime}</div>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => triggerBackup(s.id)} className="px-3 py-1 rounded-2xl border text-xs"><FiUpload/> Backup</button>
                                <button onClick={() => triggerDeploy(s.id)} className="px-3 py-1 rounded-2xl bg-sky-600 text-white text-xs"><FiRepeat/> Deploy</button>
                              </div>
                            </div>
                          ))}
                          {(!servers || servers.length === 0) && <div className="text-sm text-gray-400">No server data</div>}
                        </div>
                      </div>

                      <div className="p-4 bg-white rounded-2xl border shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="font-semibold">App Deployment Logs</div>
                          <SmallBadge>Recent</SmallBadge>
                        </div>
                        <div className="text-sm text-gray-600">
                          {/* placeholder - wire to a real endpoint */}
                          <div className="text-xs text-gray-500">No recent deployments in the last 24 hours.</div>
                        </div>

                        <div className="mt-4">
                          <div className="font-semibold text-sm mb-1">Backup Schedules</div>
                          <div className="text-xs text-gray-500">Daily at 02:00 — Next: Tomorrow</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-gray-50 rounded-md text-sm text-gray-600">
                      <div className="font-semibold mb-2">Security & Compliance</div>
                      <div>Login activity logs, change management history, and approval records are available in the Audit section.</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Messages tab */}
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

              {/* Requests tab */}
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

            </AnimatePresence>

            {/* Task list (common bottom area) */}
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

      {/* Announcement Modal */}
      <AnimatePresence>
        {announceModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.98, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 6 }} className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Send Announcement</h3>
                <button onClick={() => setAnnounceModalOpen(false)} className="p-2 rounded hover:bg-gray-100"><FiX /></button>
              </div>

              <form onSubmit={postAnnouncement} className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-500">Title</label>
                  <input value={announcement.title} onChange={(e) => setAnnouncement(s => ({ ...s, title: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1" />
                </div>

                <div>
                  <label className="block text-sm text-gray-500">Audience</label>
                  <select value={announcement.audience} onChange={(e) => setAnnouncement(s => ({ ...s, audience: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1">
                    <option value="all">All</option>
                    <option value="developers">Developers</option>
                    <option value="admins">Admins</option>
                    <option value="clients">Clients</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-500">Content</label>
                  <textarea value={announcement.content} onChange={(e) => setAnnouncement(s => ({ ...s, content: e.target.value }))} className="w-full border rounded-xl px-3 py-2 mt-1" rows={6} />
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setAnnounceModalOpen(false)} className="px-4 py-2 rounded-2xl border">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded-2xl bg-sky-600 text-white">Post</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
