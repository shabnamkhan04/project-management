import React, { useState,useEffect } from "react";
import DatePicker from "react-datepicker";
import { toast } from "react-toastify";
import { FiSearch } from "react-icons/fi";
import { FiPlus } from "react-icons/fi";
import { FiEdit2 } from "react-icons/fi";
import { FiTrash2 } from "react-icons/fi";


import { Search, Filter, Eye, Edit, Trash2 } from "lucide-react";



export default function ProjectsPage({ users, projects }) {
  const [activeSubTab, setActiveSubTab] = useState("overview");

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">📁 Project Management</h2>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-3 border-b pb-2 mb-6">
        {[
          "overview",
          "create",
          "teams",
          "timeline",
          "tasks",
          "reports",
          "issues",
          "resources",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeSubTab === tab
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-indigo-100"
            }`}
          >
            {tab === "create" ? "Create Project" :
             tab === "teams" ? "Teams & Developers" :
             tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeSubTab === "overview" && <ProjectOverview />}
      {activeSubTab === "create" && <CreateProjectForm users={users} />}
      {activeSubTab === "teams" && <TeamsDevelopersTab users={users} projects={projects} />}
      {activeSubTab === "timeline" && <TimelineTab />}
      {activeSubTab === "tasks" && <TasksBoardTab />}
      {activeSubTab === "reports" && <ReportsTab />}
      {activeSubTab === "issues" && <IssuesTab />}
      {activeSubTab === "resources" && <ResourcesTab />}
    </div>
  );
}

/* === Sub Components === */

function OverviewTab({ projects }) {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">All Projects</h3>
      <table className="w-full border text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Manager</th>
            <th className="p-2 border">Developers</th>
            <th className="p-2 border">Timeline</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p._id} className="hover:bg-gray-50">
              <td className="p-2 border">{p.name}</td>
              <td className="p-2 border">{p.manager?.name || "N/A"}</td>
              <td className="p-2 border">{p.developers?.length || 0}</td>
              <td className="p-2 border">
                {p.startDate ? new Date(p.startDate).toLocaleDateString() : "-"} →{" "}
                {p.endDate ? new Date(p.endDate).toLocaleDateString() : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


function ProjectOverview() {
  // ✅ Mock Data
  const mockProjects = [
    {
      id: 1,
      name: "Airline Booking App",
      client: "FlyHigh Corp",
      status: "Active",
      progress: 65,
      startDate: "2025-09-01",
      endDate: "2025-12-30",
      manager: "John Smith",
      teams: ["Frontend", "Backend"],
      developersCount: 8,
      issues: 3,
      nextMilestone: "API Integration",
    },
    {
      id: 2,
      name: "E-commerce Portal",
      client: "ShopEase",
      status: "Delayed",
      progress: 40,
      startDate: "2025-08-01",
      endDate: "2025-11-15",
      manager: "Alice Johnson",
      teams: ["Fullstack"],
      developersCount: 5,
      issues: 7,
      nextMilestone: "Payment Gateway",
    },
    {
      id: 3,
      name: "HR Management System",
      client: "HRPro",
      status: "Completed",
      progress: 100,
      startDate: "2025-05-01",
      endDate: "2025-09-15",
      manager: "David Miller",
      teams: ["Backend"],
      developersCount: 4,
      issues: 0,
      nextMilestone: "Project Closed",
    },
  ];

  const [projects, setProjects] = useState(mockProjects);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // ✅ Filter Logic
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.manager.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ✅ Stats
  const total = projects.length;
  const completed = projects.filter((p) => p.status === "Completed").length;
  const active = projects.filter((p) => p.status === "Active").length;
  const delayed = projects.filter((p) => p.status === "Delayed").length;
  const totalIssues = projects.reduce((sum, p) => sum + p.issues, 0);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📋 Project Overview</h1>

      {/* ✅ Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard title="Total Projects" value={total} color="bg-blue-500" />
        <StatCard title="Active" value={active} color="bg-green-500" />
        <StatCard title="Completed" value={completed} color="bg-gray-500" />
        <StatCard title="Delayed" value={delayed} color="bg-red-500" />
        <StatCard title="Total Issues" value={totalIssues} color="bg-yellow-500" />
      </div>

      {/* ✅ Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-2 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by project or manager..."
            className="w-full pl-8 pr-3 py-2 border rounded-lg"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} />
          <select
            className="border rounded-lg px-3 py-2"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Delayed">Delayed</option>
          </select>
        </div>
      </div>

      {/* ✅ Data Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
              <th className="py-3 px-4 text-left">Project</th>
              <th className="py-3 px-4 text-left">Manager</th>
              <th className="py-3 px-4 text-left">Status</th>
              <th className="py-3 px-4 text-left">Progress</th>
              <th className="py-3 px-4 text-left">Deadline</th>
              <th className="py-3 px-4 text-left">Teams</th>
              <th className="py-3 px-4 text-left">Issues</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{p.name}</td>
                <td className="py-3 px-4">{p.manager}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      p.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : p.status === "Completed"
                        ? "bg-gray-200 text-gray-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        p.progress === 100
                          ? "bg-gray-500"
                          : p.status === "Delayed"
                          ? "bg-red-500"
                          : "bg-blue-500"
                      }`}
                      style={{ width: `${p.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500">{p.progress}%</span>
                </td>
                <td className="py-3 px-4">{p.endDate}</td>
                <td className="py-3 px-4">{p.teams.join(", ")}</td>
                <td className="py-3 px-4">{p.issues}</td>
                <td className="py-3 px-4 text-center flex gap-2 justify-center">
                  <button className="text-blue-500 hover:text-blue-700">
                    <Eye size={18} />
                  </button>
                  <button className="text-green-500 hover:text-green-700">
                    <Edit size={18} />
                  </button>
                  <button className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredProjects.length === 0 && (
              <tr>
                <td
                  colSpan="8"
                  className="text-center text-gray-500 py-6"
                >
                  No projects found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ✅ Reusable Stat Card Component
const StatCard = ({ title, value, color }) => (
  <div className={`${color} text-white p-4 rounded-xl shadow`}>
    <p className="text-sm">{title}</p>
    <h2 className="text-2xl font-bold">{value}</h2>
  </div>
);

export { ProjectOverview };


function CreateProjectForm({ users }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    startDate: new Date(),
    endDate: new Date(),
    managerId: "",
    developerIds: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`✅ Project "${form.name}" Created Successfully!`);
    // TODO: send to backend: api.post("/projects", form)
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div>
        <label className="block text-gray-700 mb-1">Project Name</label>
        <input
          type="text"
          className="w-full border px-4 py-2 rounded-lg"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Description</label>
        <textarea
          className="w-full border px-4 py-2 rounded-lg"
          rows="3"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>

      <div className="flex gap-4">
        <div>
          <label className="block text-gray-700 mb-1">Start Date</label>
          <DatePicker
            selected={form.startDate}
            onChange={(date) => setForm({ ...form, startDate: date })}
            className="border px-3 py-2 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">End Date</label>
          <DatePicker
            selected={form.endDate}
            onChange={(date) => setForm({ ...form, endDate: date })}
            className="border px-3 py-2 rounded-lg"
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Assign Manager</label>
        <select
          className="w-full border px-4 py-2 rounded-lg"
          value={form.managerId}
          onChange={(e) => setForm({ ...form, managerId: e.target.value })}
          required
        >
          <option value="">Select Manager</option>
          {users
            .filter((u) => u.role === "manager")
            .map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.empId})
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Assign Developers</label>
        <select
          multiple
          className="w-full border px-4 py-2 rounded-lg h-32"
          value={form.developerIds}
          onChange={(e) =>
            setForm({
              ...form,
              developerIds: Array.from(e.target.selectedOptions, (opt) => opt.value),
            })
          }
        >
          {users
            .filter((u) => u.role === "developer")
            .map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.empId})
              </option>
            ))}
        </select>
      </div>

      <button
        type="submit"
        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
      >
        Create Project
      </button>
    </form>
  );
}

 function TeamsDevelopersTab() {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", managerId: "", memberIds: [] });
  const [search, setSearch] = useState("");
  const [editingTeamId, setEditingTeamId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const [t, u] = await Promise.all([
        api.get("/api/teams"),
        api.get("/api/users"),
      ]);
      setTeams(t.data);
      setUsers(u.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load teams/users");
    }
  }

  function toggleMember(id) {
    setForm((prev) => ({
      ...prev,
      memberIds: prev.memberIds.includes(id)
        ? prev.memberIds.filter((x) => x !== id)
        : [...prev.memberIds, id],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingTeamId) {
        await api.put(`/api/teams/${editingTeamId}`, form);
        toast.success("✅ Team updated successfully");
      } else {
        await api.post("/api/teams", form);
        toast.success("✅ Team created successfully");
      }
      resetForm();
      load();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to save team");
    }
  }

  function resetForm() {
    setForm({ name: "", managerId: "", memberIds: [] });
    setEditingTeamId(null);
    setSearch("");
  }

  function startEdit(team) {
    setEditingTeamId(team._id);
    setForm({
      name: team.name,
      managerId: team.manager?._id || "",
      memberIds: team.members ? team.members.map((m) => m._id) : [],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("✏️ Editing team: " + team.name, { icon: "🛠️" });
  }

  async function deleteTeam(id) {
    if (!confirm("Delete team?")) return;
    try {
      await api.delete(`/api/teams/${id}`);
      toast.success("🗑️ Team deleted");
      load();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete team");
    }
  }

  const developers = users.filter((u) => u.role === "developer");
  const managers = users.filter((u) => u.role === "manager");

  const filteredDevelopers = developers.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.empId && d.empId.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-xl font-bold mb-4">Teams & Developers</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* ===== Left Side: Create / Edit Team ===== */}
        <div className="p-4 border rounded">
          <h3 className="font-semibold mb-3">
            {editingTeamId ? "✏️ Edit Team" : "➕ Create Team"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Team Name */}
            <input
              required
              placeholder="Team name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-2 rounded"
            />

            {/* Manager Dropdown */}
            <select
              required
              value={form.managerId}
              onChange={(e) =>
                setForm({ ...form, managerId: e.target.value })
              }
              className="w-full border p-2 rounded"
            >
              <option value="">Select manager</option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>

            {/* Developer Search */}
            <div className="border p-3 rounded">
              <label className="block font-medium mb-2">
                Search Developers by Name / ID:
              </label>
              <input
                type="text"
                placeholder="Search developer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border p-2 rounded mb-2"
              />

              <div className="max-h-40 overflow-y-auto border p-2 rounded">
                {filteredDevelopers.length > 0 ? (
                  filteredDevelopers.map((d) => (
                    <label key={d._id} className="flex items-center gap-2 py-1">
                      <input
                        type="checkbox"
                        checked={form.memberIds.includes(d._id)}
                        onChange={() => toggleMember(d._id)}
                      />
                      <span>
                        {d.name} ({d.empId})
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No developer found</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded w-full"
              >
                {editingTeamId ? "Update Team" : "Create Team"}
              </button>
              {editingTeamId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 text-black px-4 py-2 rounded w-full"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ===== Right Side: Teams List ===== */}
        <div className="p-4 border rounded overflow-auto">
          <h3 className="font-semibold mb-3">Existing Teams</h3>
          <ul className="space-y-2">
            {teams.map((t) => (
              <li
                key={t._id}
                className="p-3 border rounded flex justify-between items-center"
              >
                <div>
                  <div className="font-medium">{t.name}</div>
                  <div className="text-xs text-gray-500">
                    Manager: {t.manager?.name || "—"}
                  </div>
                  <div className="text-xs text-gray-500">
                    Members: {(t.members || []).length}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(t)}
                    className="text-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTeam(t._id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
function TimelineTab() {
  const [timelines, setTimelines] = useState([]);
  const [form, setForm] = useState({ projectId:"", milestone:"", startDate:new Date(), endDate:new Date() });
  const [projects, setProjects] = useState([]);

  useEffect(()=>{ load(); },[]);
  async function load(){
    try{
      const [t,p] = await Promise.all([api.get("/api/project-timelines"), api.get("/api/projects")]);
      setTimelines(t.data); setProjects(p.data);
    }catch(e){ console.error(e); }
  }

  async function create(e){
    e.preventDefault();
    await api.post("/api/project-timelines", form);
    setForm({projectId:"", milestone:"", startDate:new Date(), endDate:new Date()});
    load();
  }

  async function remove(id){ if(!confirm("Delete?")) return; await api.delete(`/api/project-timelines/${id}`); load(); }

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-xl font-bold mb-4">Timeline / Milestones</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <form className="p-4 border rounded" onSubmit={create}>
          <select required value={form.projectId} onChange={e=>setForm({...form, projectId:e.target.value})} className="w-full border p-2 rounded mb-2">
            <option value="">Select project</option>
            {projects.map(p=> <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <input required placeholder="Milestone" value={form.milestone} onChange={e=>setForm({...form, milestone:e.target.value})} className="w-full border p-2 rounded mb-2"/>
          <div className="flex gap-2">
            <DatePicker selected={new Date(form.startDate)} onChange={d=>setForm({...form, startDate:d})} className="border p-2 rounded w-full"/>
            <DatePicker selected={new Date(form.endDate)} onChange={d=>setForm({...form, endDate:d})} className="border p-2 rounded w-full"/>
          </div>
          <button className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded">Add Milestone</button>
        </form>

        <div className="p-4 border rounded">
          <h3 className="font-semibold mb-2">Milestones</h3>
          <ul className="space-y-2">
            {timelines.map(t=>(
              <li key={t._id} className="p-2 border rounded flex justify-between items-center">
                <div>
                  <div className="font-medium">{t.milestone}</div>
                  <div className="text-xs text-gray-500">{t.project?.name}</div>
                  <div className="text-xs text-gray-500">{new Date(t.startDate).toLocaleDateString()} → {new Date(t.endDate).toLocaleDateString()}</div>
                </div>
                <button className="text-red-600" onClick={()=>remove(t._id)}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
function TasksBoardTab() {
  return <p>✅ Drag-and-drop Kanban tasks board here.</p>;
}
function ReportsTab() {
  return <p>📊 Project analytics and reports here.</p>;
}

function IssuesTab() {
  // ✅ State for issues
  const [issues, setIssues] = useState([
    { id: 1, title: "Login API error", severity: "High", status: "Open", assignee: "John", date: "2025-10-05" },
    { id: 2, title: "UI misalignment on dashboard", severity: "Medium", status: "In Progress", assignee: "Alice", date: "2025-10-06" },
    { id: 3, title: "Email not triggering", severity: "Critical", status: "Resolved", assignee: "Bob", date: "2025-10-07" },
  ]);

  // ✅ Form states
  const [form, setForm] = useState({ title: "", severity: "Low", status: "Open", assignee: "" });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // 🧩 Add or Update Issue
  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setIssues((prev) =>
        prev.map((i) =>
          i.id === editingId ? { ...i, ...form } : i
        )
      );
      setEditingId(null);
    } else {
      const newIssue = {
        id: Date.now(),
        ...form,
        date: new Date().toISOString().split("T")[0],
      };
      setIssues((prev) => [...prev, newIssue]);
    }
    setForm({ title: "", severity: "Low", status: "Open", assignee: "" });
  };

  // 🧩 Edit Issue
  const handleEdit = (issue) => {
    setForm(issue);
    setEditingId(issue.id);
  };

  // 🧩 Delete Issue
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this issue?")) {
      setIssues((prev) => prev.filter((i) => i.id !== id));
    }
  };

  // 🧩 Filtered and searched issues
  const filteredIssues = issues.filter((i) =>
    (filterStatus === "All" || i.status === filterStatus) &&
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  // 🎨 Helper: Status badge
  const statusBadge = (status) => {
    const colors = {
      Open: "bg-red-100 text-red-700",
      "In Progress": "bg-yellow-100 text-yellow-700",
      Resolved: "bg-green-100 text-green-700",
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full font-semibold ${colors[status] || "bg-gray-100 text-gray-700"}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg max-h-[80vh] overflow-y-auto">
      <h2 className="text-2xl font-bold mb-4">🐞 Issues & Bug Tracker</h2>

      {/* 🔍 Search and Filter */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6">
        <div className="relative w-full md:w-1/3">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search issues..."
            className="pl-10 pr-3 py-2 border rounded-lg w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border p-2 rounded-lg"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
      </div>

      {/* 🧾 Add/Edit Issue Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6 bg-gray-50 p-4 rounded-lg">
        <input
          type="text"
          placeholder="Issue Title"
          className="border p-2 rounded-lg col-span-2"
          value={form.title}
          required
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <select
          className="border p-2 rounded-lg"
          value={form.severity}
          onChange={(e) => setForm({ ...form, severity: e.target.value })}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
        <select
          className="border p-2 rounded-lg"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
        <input
          type="text"
          placeholder="Assignee"
          className="border p-2 rounded-lg"
          value={form.assignee}
          onChange={(e) => setForm({ ...form, assignee: e.target.value })}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 col-span-1 md:col-span-5"
        >
          {editingId ? (
            <>
              <FiEdit2 /> Update Issue
            </>
          ) : (
            <>
              <FiPlus /> Add Issue
            </>
          )}
        </button>
      </form>

      {/* 📋 Issues Table */}
      <div className="overflow-x-auto">
        <table className="w-full border text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Title</th>
              <th className="p-2 border">Severity</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Assignee</th>
              <th className="p-2 border">Date</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.map((i) => (
              <tr key={i.id} className="hover:bg-gray-50">
                <td className="p-2 border">{i.id}</td>
                <td className="p-2 border font-medium">{i.title}</td>
                <td className="p-2 border">{i.severity}</td>
                <td className="p-2 border">{statusBadge(i.status)}</td>
                <td className="p-2 border">{i.assignee}</td>
                <td className="p-2 border">{i.date}</td>
                <td className="p-2 border flex gap-2 justify-center">
                  <button onClick={() => handleEdit(i)} className="text-blue-500 hover:text-blue-700">
                    <FiEdit2 />
                  </button>
                  <button onClick={() => handleDelete(i.id)} className="text-red-500 hover:text-red-700">
                    <FiTrash2 />
                  </button>
                </td>
              </tr>
            ))}
            {filteredIssues.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-gray-500 p-4">
                  No issues found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ResourcesTab() {
  return <p>📂 Manage documents and project resources here.</p>;
}
