import React, { useEffect, useState, useContext } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import StatsCard from "../../components/StatsCard";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import {
  getProjects,
  getAllUsers,
  createProject,
  updateProject,
  deleteProject,
  createTransfer,
  searchAll,
} from "../../services/api";
import { AuthContext } from "../../contexts/AuthContext";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [active, setActive] = useState("dashboard");

  // 📦 Data States
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

  // 🔄 CRUD Form States
  const [editingProject, setEditingProject] = useState(null);
  const [newProject, setNewProject] = useState({ name: "", status: "Active" });

  // 🔁 Transfer Modal States
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState(null);
  const [targetProjectId, setTargetProjectId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  // 📥 Load data on mount
  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [uRes, pRes] = await Promise.all([getAllUsers(), getProjects()]);
      setUsers(Array.isArray(uRes) ? uRes : []);
      setProjects(Array.isArray(pRes) ? pRes : []);
    } catch (e) {
      console.error("Failed to load data:", e);
      setUsers([]);
      setProjects([]);
    }
  }

  // 🔍 Debounced Search
  useEffect(() => {
    const t = setTimeout(() => doSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const doSearch = async (q) => {
    if (!q.trim()) return setResults([]);
    try {
      const res = await searchAll(q);
      setResults(Array.isArray(res) ? res : []);
    } catch (e) {
      console.error(e);
    }
  };

  // 📋 Project CRUD
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await createProject(newProject);
      alert("✅ Project created");
      setNewProject({ name: "", status: "Active" });
      loadAll();
    } catch (e) {
      console.error(e);
      alert("❌ Failed to create project");
    }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      await updateProject(editingProject._id, editingProject);
      alert("✅ Project updated");
      setEditingProject(null);
      loadAll();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await deleteProject(id);
      loadAll();
    } catch (e) {
      console.error(e);
    }
  };

  // 🔁 Submit Transfer
  async function submitTransfer(e) {
    e.preventDefault();
    if (!transferTarget) return;
    const body = {
      employeeId: transferTarget._id,
      employeeName: transferTarget.name,
      currentProjectId: transferTarget.project?._id,
      requestedProjectId: targetProjectId,
      reason: transferReason,
    };
    try {
      await createTransfer(body);
      alert("✅ Transfer request submitted");
      setTransferOpen(false);
      setTransferTarget(null);
      setTargetProjectId("");
      setTransferReason("");
    } catch (e) {
      console.error(e);
      alert("❌ Failed to submit transfer");
    }
  }

  // 🧠 Safe arrays
  const safeUsers = Array.isArray(users) ? users : [];
  const safeProjects = Array.isArray(projects) ? projects : [];

  // 📊 Chart Data
  const userRoleData = [
    { name: "Admin", value: safeUsers.filter((u) => u.role === "admin").length },
    { name: "Manager", value: safeUsers.filter((u) => u.role === "manager").length },
    { name: "Developer", value: safeUsers.filter((u) => u.role === "developer").length },
  ];

  const projectStatusData = [
    { name: "Total", value: safeProjects.length },
    { name: "Active", value: safeProjects.filter((p) => p.status === "Active").length },
    { name: "Completed", value: safeProjects.filter((p) => p.status === "Completed").length },
  ];

  const COLORS = ["#4F46E5", "#F59E0B", "#10B981"];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar active={active} setActive={setActive} />
      <main className="flex-1 p-8">
        <Header
          title="Admin Dashboard"
          user={user}
          searchValue={search}
          setSearchValue={setSearch}
          showSearch={true}
        />

        {/* === Dashboard Overview === */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <StatsCard title="Total Users" value={safeUsers.length} />
          <StatsCard title="Total Projects" value={safeProjects.length} />
          <StatsCard
            title="Developers"
            value={safeUsers.filter((u) => u.role === "developer").length}
          />
        </div>

        {/* === Charts Section === */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-2xl shadow">
            <h3 className="text-lg font-semibold mb-4">User Roles</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={userRoleData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {userRoleData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow">
            <h3 className="text-lg font-semibold mb-4">Project Status</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={projectStatusData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#4F46E5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* === Search Results === */}
        <div className="bg-white p-6 rounded-2xl shadow mb-6">
          <h3 className="text-lg font-semibold mb-3">Global Search</h3>
          <DataTable
            columns={[
              { key: "name", title: "Name" },
              { key: "role", title: "Role" },
              { key: "empId", title: "Emp ID" },
              {
                key: "project",
                title: "Project",
                render: (r) => r.project?.name || "-",
              },
            ]}
            data={results}
            onEdit={(row) => {
              setTransferTarget(row);
              setTransferOpen(true);
            }}
            actions={true}
          />
        </div>

        {/* === Projects Management === */}
        <div className="bg-white p-6 rounded-2xl shadow mb-6">
          <h3 className="text-lg font-semibold mb-3">Projects Management</h3>

          {/* Create Project */}
          <form
            onSubmit={handleCreateProject}
            className="flex flex-wrap gap-3 mb-4 items-end"
          >
            <input
              type="text"
              required
              placeholder="Project Name"
              className="border p-2 rounded flex-1"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            />
            <select
              value={newProject.status}
              onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
              className="border p-2 rounded"
            >
              <option>Active</option>
              <option>Completed</option>
            </select>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Add Project
            </button>
          </form>

          {/* Project Table */}
          <DataTable
            columns={[
              { key: "name", title: "Project Name" },
              { key: "status", title: "Status" },
            ]}
            data={safeProjects}
            onEdit={(row) => setEditingProject(row)}
            onDelete={(row) => handleDeleteProject(row._id)}
            actions={true}
          />
        </div>
      </main>

      {/* === Transfer Modal === */}
      <Modal
        open={transferOpen}
        setOpen={setTransferOpen}
        title={`Request Transfer: ${transferTarget?.name || ""}`}
      >
        <form onSubmit={submitTransfer} className="space-y-3">
          <div>
            <label className="block text-sm">Current Project</label>
            <input
              className="w-full border p-2 rounded"
              value={transferTarget?.project?.name || ""}
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm">Choose Target Project</label>
            <select
              required
              className="w-full border p-2 rounded"
              value={targetProjectId}
              onChange={(e) => setTargetProjectId(e.target.value)}
            >
              <option value="">Select project</option>
              {safeProjects.map((p) => (
                <option value={p._id} key={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm">Reason</label>
            <textarea
              required
              className="w-full border p-2 rounded"
              value={transferReason}
              onChange={(e) => setTransferReason(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="px-4 py-2 rounded border"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Submit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
