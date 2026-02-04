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

// React Query
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Socket.IO
import { io } from "socket.io-client";

// ---------- Configuration ----------
const SOCKET_URL = "http://localhost:5000"; // provided by you
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      retry: 1,
      staleTime: 1000 * 30, // 30s
    },
    mutations: {
      retry: 1,
    },
  },
});

// ---------- Small UI helpers (Toast, Modal) ----------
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
            className={`px-4 py-2 rounded-2xl shadow-lg text-sm backdrop-blur-sm ${t.type === "error" ? "bg-red-600 text-white" : "bg-white/90 text-gray-900"}`}
            onClick={() => removeToast(t.id)}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Modal({ open, title, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.98, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98, y: 6 }} className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-100/60">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><FiX/></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Main wrapper (provides QueryClient) ----------
export default function ManagerDashboardWrapper() {
  return (
    <QueryClientProvider client={queryClient}>
      <ManagerDashboard />
    </QueryClientProvider>
  );
}

// ---------- Manager Dashboard (single-file, React Query + Socket.IO) ----------
function ManagerDashboard() {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("app:theme") === "dark");

  const [date, setDate] = useState(new Date());

  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("All");

  const [assignOpen, setAssignOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", description: "", assignee: "", dueDate: "" });

  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((s) => [...s, { id, message, type }]);
    setTimeout(() => setToasts((s) => s.filter((t) => t.id !== id)), 5000);
  };
  const removeToast = (id) => setToasts((s) => s.filter((t) => t.id !== id));

  const queryClient = useQueryClient();

  // --- Queries using React Query ---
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


  // --- Mutations with optimistic updates ---
  const createTaskMutation = useMutation((payload) => api.post("/manager/tasks", payload).then(r => r.data), {
    onMutate: async (newTaskPayload) => {
      await queryClient.cancelQueries(["tasks"]);
      const previous = queryClient.getQueryData(["tasks"]) || [];
      const optimistic = [{ id: `temp-${Date.now()}`, ...newTaskPayload }, ...previous];
      queryClient.setQueryData(["tasks"], optimistic);
      return { previous };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(["tasks"], context.previous);
      addToast("Failed to create task", "error");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(["tasks"]);
      addToast("Task created");
    },
  });

  const updateTaskMutation = useMutation(({ id, payload }) => api.put(`/manager/tasks/${id}`, payload).then(r => r.data), {
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries(["tasks"]);
      const previous = queryClient.getQueryData(["tasks"]) || [];
      queryClient.setQueryData(["tasks"], (old = []) => old.map(t => t.id === id ? { ...t, ...payload } : t));
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData(["tasks"], context.previous);
      addToast("Failed to update", "error");
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["tasks"]);
      addToast("Task updated");
    },
  });

  const deleteTaskMutation = useMutation((id) => api.delete(`/manager/tasks/${id}`), {
    onMutate: async (id) => {
      await queryClient.cancelQueries(["tasks"]);
      const previous = queryClient.getQueryData(["tasks"]) || [];
      queryClient.setQueryData(["tasks"], (old = []) => old.filter(t => t.id !== id));
      return { previous };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(["tasks"], context.previous);
      addToast("Failed to delete", "error");
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["tasks"]);
      addToast("Task deleted");
    },
  });

  const patchStatusMutation = useMutation(({ id, status }) => api.patch(`/manager/tasks/${id}/status`, { status }).then(r => r.data), {
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries(["tasks"]);
      const previous = queryClient.getQueryData(["tasks"]) || [];
      queryClient.setQueryData(["tasks"], (old = []) => old.map(t => t.id === id ? { ...t, status } : t));
      return { previous };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData(["tasks"], context.previous);
      addToast("Status update failed", "error");
    },
    onSuccess: () => queryClient.invalidateQueries(["tasks"]),
  });

  // Requests and messages simple mutations (no optimistic for brevity)
  const requestActionMutation = useMutation(({ id, action }) => api.post(`/manager/requests/${id}/action`, { action }).then(r => r.data), {
    onSuccess: (data) => {
      queryClient.setQueryData(["requests"], (old = []) => old.map(r => r.id === data.id ? data : r));
      addToast("Request updated");
    },
    onError: () => addToast("Failed to update request", "error"),
  });

  const replyMessageMutation = useMutation(({ id, content }) => api.post(`/manager/messages/${id}/reply`, { content }).then(r => r.data), {
    onSuccess: () => { queryClient.invalidateQueries(["messages"]); addToast("Replied"); },
    onError: () => addToast("Reply failed", "error"),
  });

  // ---------- Socket.IO realtime setup ----------
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });

    socket.on("connect", () => {
      addToast("Connected to realtime server");
    });

    socket.on("taskCreated", (task) => {
      queryClient.setQueryData(["tasks"], (old = []) => [task, ...old.filter(t => t.id !== task.id)]);
      addToast(`New task: ${task.title}`);
    });

    socket.on("taskUpdated", (task) => {
      queryClient.setQueryData(["tasks"], (old = []) => old.map(t => t.id === task.id ? task : t));
      addToast(`Task updated: ${task.title}`);
    });

    socket.on("taskDeleted", ({ id }) => {
      queryClient.setQueryData(["tasks"], (old = []) => old.filter(t => t.id !== id));
      addToast(`Task deleted`);
    });

    socket.on("newMessage", (msg) => {
      queryClient.setQueryData(["messages"], (old = []) => [msg, ...old.filter(m => m.id !== msg.id)]);
      addToast(`New message from ${msg.senderName}`);
    });

    socket.on("requestUpdated", (req) => {
      queryClient.setQueryData(["requests"], (old = []) => old.map(r => r.id === req.id ? req : r));
      addToast(`Request ${req.type} updated`);
    });

    socket.on("disconnect", () => addToast("Realtime disconnected", "error"));

    return () => socket.disconnect();
  }, [queryClient]);

  // ---------- Derived / filtered data ----------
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

  // ---------- UI actions ----------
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
  const handleRequestAction = (id, action) => requestActionMutation.mutate({ id, action });
  const handleReply = (id, content) => replyMessageMutation.mutate({ id, content });

  useEffect(() => { localStorage.setItem("app:theme", darkMode ? "dark" : "light"); }, [darkMode]);

  // ---------- Render (Minimal Gradient Pro styling retained) ----------
  return (
    <div className={`min-h-screen ${darkMode ? "bg-gradient-to-br from-gray-900 to-gray-800 text-white" : "bg-gradient-to-br from-indigo-50 via-white to-rose-50 text-gray-900"}`}>
      <Toast toasts={toasts} removeToast={removeToast} />

      <div className="max-w-screen-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-400 flex items-center justify-center shadow-xl text-white text-lg font-bold">MP</div>
            <div>
              <h1 className="text-2xl font-semibold leading-tight">Manager Dashboard</h1>
              <p className="text-sm text-gray-500">Minimal Gradient Pro — polished, rounded UI</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-3 bg-white/70 dark:bg-white/5 px-3 py-2 rounded-2xl shadow-sm border border-gray-100/60">
              <FiSearch className="text-gray-500" />
              <input className="outline-none bg-transparent text-sm" placeholder="Search tasks, people..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>

            <button onClick={() => setDarkMode(s => !s)} className="p-2 rounded-2xl bg-white/80 dark:bg-gray-800 shadow">
              {darkMode ? <FiSun/> : <FiMoon/>}
            </button>

            <button onClick={logout} className="px-3 py-2 rounded-2xl bg-red-600 text-white shadow">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="rounded-2xl p-4 bg-white/80 dark:bg-gray-900/60 backdrop-blur-md shadow">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Navigation</h3>
                <span className="text-xs text-gray-500">Quick</span>
              </div>

              {[{label:'Admin',items:[{key:'dashboard',label:'Dashboard',icon:<FiHome/>},{key:'team',label:'Team',icon:<FiUsers/>}]},{label:'Dev',items:[{key:'assign',label:'Assign',icon:<FiClipboard/>},{key:'reports',label:'Reports',icon:<FiBarChart2/>}]},{label:'Comms',items:[{key:'messages',label:'Messages',icon:<FiMessageSquare/>},{key:'requests',label:'Requests',icon:<FiGitPullRequest/>}]}].map(section=> (
                <div key={section.label} className="mb-3">
                  <div className="text-xs font-medium text-gray-500 mb-2">{section.label}</div>
                  <div className="flex flex-col gap-2">
                    {section.items.map(it=> (
                      <button key={it.key} onClick={()=>setActiveTab(it.key)} className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white/60 dark:hover:bg-gray-800 transition ${activeTab===it.key? 'bg-white dark:bg-gray-800 shadow-lg':''}`}>
                        <span className="text-indigo-600">{it.icon}</span>
                        <span className="font-medium text-sm">{it.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="mt-4">
                <button onClick={() => openAssign(null)} className="w-full px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-400 text-white shadow">New Task <FiPlus className="inline-block ml-2"/></button>
              </div>
            </div>
          </aside>

          {/* Main */}
          <main className="col-span-12 lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div key="dash" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                      <h4 className="text-sm text-gray-500">Upcoming</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(tasks || []).filter(t=>t.status==='Pending').length}</div>
                          <div className="text-xs text-gray-400">Pending Tasks</div>
                        </div>
                        <div className="text-3xl text-indigo-500">⏳</div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                      <h4 className="text-sm text-gray-500">Team</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(team || []).length}</div>
                          <div className="text-xs text-gray-400">Active Members</div>
                        </div>
                        <div className="text-3xl text-green-400">👥</div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                      <h4 className="text-sm text-gray-500">Completed</h4>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-semibold">{(tasks || []).filter(t=>t.status==='Completed').length}</div>
                          <div className="text-xs text-gray-400">Finished Today</div>
                        </div>
                        <div className="text-3xl text-blue-400">✅</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">Task Overview</h3>
                        <div className="text-sm text-gray-400">Summary</div>
                      </div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" radius={[8,8,0,0]} fill="#6D28D9" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                      <h3 className="font-semibold">Calendar</h3>
                      <div className="mt-3"><Calendar value={date} onChange={setDate} /></div>
                    </div>
                  </div>

                </motion.div>
              )}

              {activeTab === 'team' && (
                <motion.div key="team" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Team Members</h3>
                      <div className="text-sm text-gray-400">{(team || []).length} total</div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {(team || []).map(m => (
                        <div key={m.id} className="p-3 rounded-xl bg-white/80 dark:bg-gray-800/50 shadow-sm flex items-center justify-between">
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

              {activeTab === 'assign' && (
                <motion.div key="assign" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Assign Tasks</h3>
                      <button onClick={() => openAssign(null)} className="px-3 py-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-400 text-white">New Task</button>
                    </div>

                    <div className="text-sm text-gray-500">Create tasks quickly and assign to team members.</div>

                  </div>
                </motion.div>
              )}

              {activeTab === 'messages' && (
                <motion.div key="msgs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Messages</h3>
                      <div className="text-sm text-gray-400">{(messages || []).length}</div>
                    </div>

                    <div className="space-y-3">
                      {(messages || []).map(m => (
                        <div key={m.id} className="p-3 rounded-xl bg-white/80 dark:bg-gray-800/50 shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium">{m.subject}</div>
                              <div className="text-sm text-gray-500">{m.content}</div>
                              <div className="text-xs text-gray-400 mt-2">From: {m.senderName}</div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <button onClick={() => { /* open reply inline */ }} className="text-sm px-2 py-1 rounded border">Reply</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'requests' && (
                <motion.div key="req" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Requests</h3>
                      <div className="text-sm text-gray-400">{(requests || []).length}</div>
                    </div>

                    <div className="space-y-3">
                      {(requests || []).map(r => (
                        <div key={r.id} className="p-3 rounded-xl bg-white/80 dark:bg-gray-800/50 shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium">{r.type}</div>
                              <div className="text-sm text-gray-500">{r.reason}</div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => handleRequestAction(r.id, 'approve')} className="px-3 py-1 rounded-2xl bg-green-500 text-white">Approve</button>
                              <button onClick={() => handleRequestAction(r.id, 'deny')} className="px-3 py-1 rounded-2xl border">Deny</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reports' && (
                <motion.div key="reports" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
                    <h3 className="font-semibold mb-2">Reports</h3>
                    <div className="text-sm text-gray-500">Filter and export reports (coming soon).</div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>

            {/* Task list */}
            <div className="mt-6 p-4 rounded-2xl bg-white dark:bg-gray-900/60 shadow border border-gray-100/60">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-500">Tasks</div>
                  <div className="text-sm text-gray-400">Total {(filteredTasks || []).length}</div>
                </div>

                <div className="flex items-center gap-2">
                  <FiFilter className="text-gray-400" />
                  <select value={taskFilter} onChange={(e)=>setTaskFilter(e.target.value)} className="text-sm border rounded-xl px-3 py-1">
                    <option>All</option>
                    <option>Completed</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(filteredTasks || []).map(task => (
                  <div key={task.id} className="p-3 rounded-xl bg-white/90 dark:bg-gray-800/60 shadow-sm flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs text-gray-500">{task.description}</div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${task.status==='Completed'? 'bg-green-100 text-green-700' : task.status==='In Progress'? 'bg-yellow-100 text-yellow-700': 'bg-gray-100 text-gray-700'}`}>{task.status}</span>
                        <div className="flex gap-2">
                          <button onClick={()=>toggleTaskStatus(task)} className="p-1 rounded hover:bg-gray-100"><FiCheckCircle/></button>
                          <button onClick={()=>openAssign(task)} className="p-1 rounded hover:bg-gray-100"><FiEdit/></button>
                          <button onClick={()=>handleDeleteTask(task.id)} className="p-1 rounded hover:bg-gray-100"><FiTrash2/></button>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-gray-400 flex justify-between">
                      <div>Assignee: {task.assigneeName || 'Unassigned'}</div>
                      <div>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </main>
        </div>
      </div>

      <Modal open={assignOpen} onClose={() => { setAssignOpen(false); setEditingTask(null); }} title={editingTask ? 'Edit Task' : 'Create Task'}>
        <form onSubmit={handleAssignSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-500">Title</label>
            <input value={newTask.title} onChange={(e)=>setNewTask(s=>({...s,title:e.target.value}))} className="w-full border rounded-xl px-3 py-2 mt-1" />
          </div>
          <div>
            <label className="block text-sm text-gray-500">Description</label>
            <textarea value={newTask.description} onChange={(e)=>setNewTask(s=>({...s,description:e.target.value}))} className="w-full border rounded-xl px-3 py-2 mt-1" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-500">Assignee</label>
              <select value={newTask.assignee} onChange={(e)=>setNewTask(s=>({...s,assignee:e.target.value}))} className="w-full border rounded-xl px-3 py-2 mt-1">
                <option value="">Unassigned</option>
                {(team || []).map(m=> <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-500">Due Date</label>
              <input type="date" value={newTask.dueDate} onChange={(e)=>setNewTask(s=>({...s,dueDate:e.target.value}))} className="w-full border rounded-xl px-3 py-2 mt-1" />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setAssignOpen(false); setEditingTask(null); }} className="px-4 py-2 rounded-2xl border">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-400 text-white">{editingTask ? 'Save' : 'Create'}</button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
