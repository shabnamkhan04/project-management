// frontend/src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState, useContext } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import StatsCard from "../../components/StatsCard";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import api, { searchAll, createTransfer } from "../../services/api";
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

  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState(null);
  const [targetProjectId, setTargetProjectId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [uRes, pRes] = await Promise.all([
        api.get("/users"),
        api.get("/projects"),
      ]);
      setUsers(uRes.data);
      setProjects(pRes.data);
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => doSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const doSearch = async (q) => {
    if (!q.trim()) return setResults([]);
    try {
      const res = await searchAll(q);
      setResults(res);
    } catch (e) {
      console.error(e);
    }
  };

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
      alert("Transfer request submitted");
      setTransferOpen(false);
    } catch (e) {
      console.error(e);
      alert("Failed to submit");
    }
  }

  const userRoleData = [
    {
      name: "Admin",
      value: users.filter((u) => u.role === "admin").length,
    },
    {
      name: "Manager",
      value: users.filter((u) => u.role === "manager").length,
    },
    {
      name: "Developer",
      value: users.filter((u) => u.role === "developer").length,
    },
  ];
  const COLORS = ["#4F46E5", "#F59E0B", "#10B981"];
  const projectStatusData = [
    { name: "Total", value: projects.length },
    {
      name: "Active",
      value: projects.filter((p) => p.status === "Active").length,
    },
    {
      name: "Completed",
      value: projects.filter((p) => p.status === "Completed").length,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar active={active} setActive={setActive} />
      <main className="flex-1 p-8">
        <Header
          title={
            active === "dashboard"
              ? "Dashboard"
              : active.charAt(0).toUpperCase() + active.slice(1)
          }
          user={user}
          searchValue={search}
          setSearchValue={setSearch}
          showSearch={true}
        />

        {active === "dashboard" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <StatsCard title="Total Users" value={users.length} />
              <StatsCard title="Total Projects" value={projects.length} />
              <StatsCard
                title="Managers"
                value={users.filter((u) => u.role === "manager").length}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white p-6 rounded-2xl shadow">
                <h3 className="text-lg font-semibold mb-4">
                  User Roles Distribution
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={userRoleData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={80}
                      label
                    >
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

            <div className="bg-white p-6 rounded-2xl shadow mb-6">
              <h3 className="text-lg font-semibold mb-3">Global Search</h3>
              <div className="mb-3">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by developer, manager, emp id, project name..."
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <DataTable
                columns={[
                  { key: "name", title: "Name" },
                  { key: "role", title: "Role" },
                  { key: "empId", title: "Emp ID" },
                  {
                    key: "project",
                    title: "Project",
                    render: (r) => r.project?.name || "",
                  },
                ]}
                data={results}
                onEdit={(row) => setTransferTarget(row)}
                actions={true}
              />
            </div>
          </>
        )}
      </main>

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
              {projects.map((p) => (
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
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
