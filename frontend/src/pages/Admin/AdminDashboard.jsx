// ✅ frontend/src/pages/Admin/AdminDashboard.jsx
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import React, { useEffect, useState, useMemo, useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Notifications from "../../components/Notifications";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { FiBarChart2 } from "react-icons/fi";
import { FiMessageSquare } from "react-icons/fi";
import ProjectsPage from "./ProjectsPage";


import {
  FiHome,
  FiCheckCircle,
  FiUser,
  FiUsers,
  FiGitPullRequest,
  FiCalendar,
  FiFileText,
  FiUserCheck, 
  FiBook,
  FiClock,
  FiBriefcase,
  FiTool,
  FiMessageCircle,
  FiLogOut,
  FiSearch,   // ✅ add this line
} from "react-icons/fi";

import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [transferRequests, setTransferRequests] = useState([]);
  const [newTeam, setNewTeam] = useState({ name: "", managerId: "", memberIds: [] });
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [communications, setCommunications] = useState([]);
  const [kpis, setKPIs] = useState([]);



  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
  try {
    setLoading(true);
    const [teamRes, userRes, projRes, transferRes, taskRes, communicationRes, kpiRes] = await Promise.all([
      api.get("/teams"),
      api.get("/users"),
      api.get("/projects"),
      api.get("/transfer-requests"),
      api.get("/tasks"),
      api.get("/communications"),
      api.get("/kpis"),
    ]);

    setTeams(teamRes.data);
    setUsers(userRes.data);
    setProjects(projRes.data);
    setTransferRequests(transferRes.data);
    setTasks(taskRes.data);
    setCommunications(communicationRes.data);
    setKPIs(kpiRes.data);
  } catch (err) {
    console.error("❌ Error loading admin dashboard:", err);
  } finally {
    setLoading(false);
  }
}


  async function handleCreateTeam() {
    if (!newTeam.name || !newTeam.managerId) {
      alert("Please provide team name and assign a manager.");
      return;
    }
    try {
      await api.post("/teams", newTeam);
      alert("✅ Team created!");
      setNewTeam({ name: "", managerId: "", memberIds: [] });
      loadData();
    } catch (err) {
      console.error("❌ Error creating team:", err);
      alert("Failed to create team");
    }
  }

  async function approveTransfer(id) {
    try {
      await api.put(`/transfer-requests/${id}/approve`);
      alert("✅ Transfer Approved & Email Sent!");
      setTransferRequests((prev) =>
        prev.map((r) =>
          r._id === id ? { ...r, status: "approved", approvedAt: new Date().toISOString() } : r
        )
      );
    } catch (err) {
      console.error("❌ Error approving transfer:", err);
      alert("Failed to approve transfer");
    }
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleData = [
    { name: "Managers", value: users.filter((u) => u.role === "manager").length },
    { name: "Developers", value: users.filter((u) => u.role === "developer").length },
  ];
  const COLORS = ["#4F46E5", "#10B981"];

  return (
    <div className="flex min-h-screen bg-gray-100">
     {/* Sidebar */}
<aside className="w-64 h-screen bg-gray-900 text-white p-6 flex flex-col overflow-y-auto">
  <h2 className="text-2xl font-bold mb-8 text-center">💼 Admin Panel</h2>

  <nav className="flex-1 space-y-3 text-sm">
    {/* Dashboard (direct) */}
    <div
      onClick={() => setActiveTab("dashboard")}
      className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
        activeTab === "dashboard" ? "bg-gray-700" : "hover:bg-gray-800"
      }`}
    >
      <FiHome /> <span>Dashboard</span>
    </div>

    {/* Management */}
    <DropdownMenu
      title="Management"
      icon={<FiUsers />}
      items={[
        { key: "projects", label: "Projects", icon: <FiFileText /> },
        { key: "teams", label: "Teams", icon: <FiUsers /> },
        { key: "developers", label: "Developers", icon: <FiUser /> },
        { key: "managers", label: "Managers", icon: <FiUserCheck /> },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* Operations */}
    <DropdownMenu
      title="Operations"
      icon={<FiGitPullRequest />}
      items={[
        { key: "transfers", label: "Transfers", icon: <FiGitPullRequest /> },
        { key: "reports", label: "Reports", icon: <FiFileText /> },
        { key: "tasks", label: "Tasks", icon: <FiCheckCircle /> },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* Communication */}
    <DropdownMenu
      title="Communication"
      icon={<FiMessageSquare />}
      items={[
        { key: "communications", label: "Messages", icon: <FiMessageSquare /> },
      ]}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />

    {/* KPIs */}
    <div
      onClick={() => setActiveTab("kpis")}
      className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all ${
        activeTab === "kpis" ? "bg-gray-700" : "hover:bg-gray-800"
      }`}
    >
      <FiBarChart2 /> <span>KPIs</span>
    </div>
  </nav>

  {/* Footer */}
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


      {/* Main Content */}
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
              <>
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                  <DashboardCard title="Total Users" value={users.length} />
                  <DashboardCard title="Managers" value={users.filter((u) => u.role === "manager").length} />
                  <DashboardCard title="Developers" value={users.filter((u) => u.role === "developer").length} />
                  <DashboardCard title="Projects" value={projects.length} />
                  <DashboardCard title="Total Teams" value={teams.length} />
                </div>

                {/* Charts */}
                <div className="bg-white p-6 rounded-lg shadow w-full md:w-1/2">
                  <h3 className="text-lg font-semibold mb-4">👥 Role Distribution</h3>
                  <PieChart width={300} height={250}>
                    <Pie dataKey="value" data={roleData} cx="50%" cy="50%" outerRadius={80}>
                      {roleData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </div>
              </>
            )}

            {activeTab === "teams" && (
              <TeamsTab newTeam={newTeam} setNewTeam={setNewTeam} users={users} teams={teams} handleCreateTeam={handleCreateTeam} />
            )}
            
             {activeTab === "projects" && (
              <ProjectsPage users={users} projects={projects} />
            )}

            {activeTab === "developers" && <DevelopersTab users={users} teams={teams} />}

            {activeTab === "managers" && <ManagersTab users={users} teams={teams} />}

            {activeTab === "transfers" && <TransfersTab transferRequests={transferRequests} onApprove={approveTransfer} />}

            {activeTab === "reports" && <ReportsTab transferRequests={transferRequests} />}
            
            {activeTab === "tasks" && <TasksTab tasks={tasks} setTasks={setTasks} users={users} />}

            {activeTab === "communications" && <CommunicationsTab communications ={communications} setCommunications={setCommunications} users={users} />}

            {activeTab === "kpis" && <KPIsTab kpis ={kpis} setKPIs={setKPIs} users={users} />}


          </>
        )}
      </main>
    </div>
  );
}
function DropdownMenu({ title, icon, items, activeTab, setActiveTab }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-1">
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition-all"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span>{title}</span>
        </div>
        <span className="text-xs">{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div className="pl-8 space-y-1">
          {items.map((item) => (
            <div
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer transition-all ${
                activeTab === item.key ? "bg-gray-700" : "hover:bg-gray-700"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


/* === Subcomponents === */

function DashboardCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition">
      <h3 className="text-gray-600">{title}</h3>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

// ✅ frontend/src/pages/Admin/Tabs/TeamsTab.jsx

function TeamsTab({ newTeam, setNewTeam, users, teams, handleCreateTeam }) {
  const [editTeam, setEditTeam] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterManager, setFilterManager] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [devSearch, setDevSearch] = useState(""); // 🔍 for create
  const [editDevSearch, setEditDevSearch] = useState(""); // 🔍 for edit
  const teamsPerPage = 5;

  // 🧠 Precompute developer info with team + manager
  const developersWithTeamInfo = useMemo(() => {
    return users
      .filter((u) => u.role === "developer")
      .map((dev) => {
        const assignedTeam = teams.find((t) => t.members?.some((m) => m._id === dev._id));
        return {
          ...dev,
          teamName: assignedTeam?.name || "Unassigned",
          managerName: assignedTeam?.manager?.name || "—",
        };
      });
  }, [users, teams]);

  // 🔍 Filter developers by search
  const filteredDevelopers = useMemo(() => {
    return developersWithTeamInfo.filter((dev) => {
      const query = devSearch.toLowerCase();
      return (
        dev.name.toLowerCase().includes(query) ||
        dev._id.toLowerCase().includes(query) ||
        dev.teamName.toLowerCase().includes(query) ||
        dev.managerName.toLowerCase().includes(query)
      );
    });
  }, [developersWithTeamInfo, devSearch]);

  const filteredEditDevelopers = useMemo(() => {
    return developersWithTeamInfo.filter((dev) => {
      const query = editDevSearch.toLowerCase();
      return (
        dev.name.toLowerCase().includes(query) ||
        dev._id.toLowerCase().includes(query) ||
        dev.teamName.toLowerCase().includes(query) ||
        dev.managerName.toLowerCase().includes(query)
      );
    });
  }, [developersWithTeamInfo, editDevSearch]);

  // ✅ Filter and Search Logic
  const filteredTeams = useMemo(() => {
    return teams.filter((t) => {
      const matchesName = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesManager = filterManager ? t.manager?._id === filterManager : true;
      return matchesName && matchesManager;
    });
  }, [teams, searchTerm, filterManager]);

  // ✅ Pagination Logic
  const indexOfLast = currentPage * teamsPerPage;
  const indexOfFirst = indexOfLast - teamsPerPage;
  const currentTeams = filteredTeams.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTeams.length / teamsPerPage);

  // ✏️ Edit
  const handleEditClick = (team) => {
    setEditTeam({
      _id: team._id,
      name: team.name,
      managerId: team.manager?._id || "",
      memberIds: team.members?.map((m) => m._id) || [],
    });
    setShowEditModal(true);
  };

  const handleUpdateTeam = async () => {
    if (!editTeam.name || !editTeam.managerId) {
      alert("Please fill all fields!");
      return;
    }
    try {
      await api.put(`/teams/${editTeam._id}`, editTeam);
      alert("✅ Team updated successfully!");
      setShowEditModal(false);
      setEditTeam(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to update team");
    }
  };

  const handleDeleteTeam = async (id) => {
    if (!window.confirm("⚠️ Are you sure you want to delete this team?")) return;
    try {
      await api.delete(`/teams/${id}`);
      alert("🗑️ Team deleted successfully!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete team");
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">🏢 Team Management</h2>

      {/* ➕ Create New Team */}
      <div className="bg-white p-6 rounded-lg shadow mb-10">
        <h3 className="text-lg font-semibold mb-4">➕ Create New Team</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 font-medium mb-2">Team Name</label>
            <input
              type="text"
              placeholder="Enter Team Name"
              value={newTeam.name}
              onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring focus:ring-indigo-200"
            />
          </div>

          <div>
            <label className="block text-gray-600 font-medium mb-2">Assign Manager</label>
            <select
              value={newTeam.managerId}
              onChange={(e) => setNewTeam({ ...newTeam, managerId: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring focus:ring-indigo-200"
            >
              <option value="">-- Select Manager --</option>
              {users
                .filter((u) => u.role === "manager")
                .map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* 🔍 Developer Search */}
        <div className="mt-4">
          <label className="block text-gray-600 font-medium mb-2">Select Developers</label>
          <input
            type="text"
            placeholder="Search developer by name, ID, team..."
            value={devSearch}
            onChange={(e) => setDevSearch(e.target.value)}
            className="mb-2 border border-gray-300 rounded-lg px-3 py-2 w-full text-sm"
          />

          <div className="border rounded-lg p-3 max-h-64 overflow-y-auto">
            {filteredDevelopers.map((dev) => (
              <label
                key={dev._id}
                className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b py-2 ${
                  dev.teamName !== "Unassigned" ? "opacity-60" : ""
                }`}
              >
                <div>
                  <span className="font-medium text-gray-800">{dev.name}</span>
                  <span className="ml-2 text-xs text-gray-500">ID: {dev._id}</span>
                  <div className="text-xs text-gray-600">
                    Team: {dev.teamName} | Manager: {dev.managerName}
                  </div>
                </div>
                <input
                  type="checkbox"
                  value={dev._id}
                  disabled={dev.teamName !== "Unassigned"}
                  checked={newTeam.memberIds.includes(dev._id)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setNewTeam((prev) => ({
                      ...prev,
                      memberIds: checked
                        ? [...prev.memberIds, dev._id]
                        : prev.memberIds.filter((id) => id !== dev._id),
                    }));
                  }}
                />
              </label>
            ))}
            {filteredDevelopers.length === 0 && (
              <p className="text-center text-sm text-gray-500 py-4">No matching developers found.</p>
            )}
          </div>
        </div>

        <button
          onClick={handleCreateTeam}
          className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          ✅ Create Team
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <input
          type="text"
          placeholder="🔍 Search by team name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/3"
        />
        <select
          value={filterManager}
          onChange={(e) => setFilterManager(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/4"
        >
          <option value="">All Managers</option>
          {users
            .filter((u) => u.role === "manager")
            .map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
        </select>
      </div>

      {/* 📋 Teams Table */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">📋 All Teams</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center border">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-2 px-4 border">Team Name</th>
                <th className="py-2 px-4 border">Manager</th>
                <th className="py-2 px-4 border">Developers</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentTeams.map((t) => (
                <tr key={t._id} className="border hover:bg-gray-50">
                  <td className="py-2 px-4 border font-semibold">{t.name}</td>
                  <td className="py-2 px-4 border">{t.manager?.name || "—"}</td>
                  <td className="py-2 px-4 border">
                    {t.members?.length > 0 ? t.members.map((m) => m.name).join(", ") : "—"}
                  </td>
                  <td className="py-2 px-4 border flex justify-center gap-2">
                    <button
                      onClick={() => handleEditClick(t)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTeam(t._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-xs"
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
              {currentTeams.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-4 text-gray-500">
                    No teams found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-4 gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded-lg border ${
                currentPage === i + 1
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* ✏️ Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4">✏️ Edit Team</h3>
            <input
              type="text"
              value={editTeam.name}
              onChange={(e) => setEditTeam({ ...editTeam, name: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            />
            <select
              value={editTeam.managerId}
              onChange={(e) => setEditTeam({ ...editTeam, managerId: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            >
              <option value="">Select Manager</option>
              {users
                .filter((u) => u.role === "manager")
                .map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
            </select>

            {/* 🔍 Developer Search */}
            <input
              type="text"
              placeholder="Search developer..."
              value={editDevSearch}
              onChange={(e) => setEditDevSearch(e.target.value)}
              className="mb-2 border border-gray-300 rounded-lg px-3 py-2 w-full text-sm"
            />

            <div className="max-h-40 overflow-y-auto border p-2 rounded mb-4">
              {filteredEditDevelopers.map((dev) => (
                <label
                  key={dev._id}
                  className={`flex justify-between items-center text-sm ${
                    dev.teamName !== "Unassigned" &&
                    !editTeam.memberIds.includes(dev._id)
                      ? "opacity-60"
                      : ""
                  }`}
                >
                  <span>
                    {dev.name} ({dev.teamName})
                  </span>
                  <input
                    type="checkbox"
                    value={dev._id}
                    disabled={
                      dev.teamName !== "Unassigned" &&
                      !editTeam.memberIds.includes(dev._id)
                    }
                    checked={editTeam.memberIds.includes(dev._id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setEditTeam((prev) => ({
                        ...prev,
                        memberIds: checked
                          ? [...prev.memberIds, dev._id]
                          : prev.memberIds.filter((id) => id !== dev._id),
                      }));
                    }}
                  />
                </label>
              ))}
              {filteredEditDevelopers.length === 0 && (
                <p className="text-center text-sm text-gray-500 py-2">
                  No matching developers found.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateTeam}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}


function DevelopersTab({ users, teams }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTeam, setFilterTeam] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editDev, setEditDev] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const developersPerPage = 5;

  // ✅ Filter + Search
  const filteredDevelopers = useMemo(() => {
    return users
      .filter((u) => u.role === "developer")
      .filter((dev) => {
        const matchName = dev.name.toLowerCase().includes(searchTerm.toLowerCase());
        const devTeam = teams.find((t) => t.members?.some((m) => m._id === dev._id));
        const matchTeam = filterTeam ? devTeam?._id === filterTeam : true;
        return matchName && matchTeam;
      });
  }, [users, searchTerm, filterTeam, teams]);

  // ✅ Pagination
  const indexOfLast = currentPage * developersPerPage;
  const indexOfFirst = indexOfLast - developersPerPage;
  const currentDevs = filteredDevelopers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredDevelopers.length / developersPerPage);

  // ✏️ Edit
  const handleEditClick = (dev) => {
    setEditDev({ ...dev });
    setShowEditModal(true);
  };

  const handleUpdateDeveloper = async () => {
    if (!editDev.name || !editDev.email) {
      alert("Please fill all fields!");
      return;
    }
    try {
      await api.put(`/users/${editDev._id}`, editDev);
      alert("✅ Developer updated successfully!");
      setShowEditModal(false);
      setEditDev(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to update developer");
    }
  };

  const handleDeleteDeveloper = async (id) => {
    if (!window.confirm("⚠️ Delete this developer?")) return;
    try {
      await api.delete(`/users/${id}`);
      alert("🗑️ Developer deleted!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete developer");
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">👨‍💻 Developer Management</h2>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <input
          type="text"
          placeholder="🔍 Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/3"
        />
        <select
          value={filterTeam}
          onChange={(e) => setFilterTeam(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/4"
        >
          <option value="">All Teams</option>
          {teams.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">📋 All Developers</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center border">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-2 px-4 border">Name</th>
                <th className="py-2 px-4 border">Email</th>
                <th className="py-2 px-4 border">Team</th>
                <th className="py-2 px-4 border">Manager</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentDevs.map((dev) => {
                const team = teams.find((t) => t.members?.some((m) => m._id === dev._id));
                return (
                  <tr key={dev._id} className="border hover:bg-gray-50">
                    <td className="py-2 px-4 border">{dev.name}</td>
                    <td className="py-2 px-4 border">{dev.email}</td>
                    <td className="py-2 px-4 border">{team?.name || "—"}</td>
                    <td className="py-2 px-4 border">{team?.manager?.name || "—"}</td>
                    <td className="py-2 px-4 border flex justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(dev)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteDeveloper(dev._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-xs"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {currentDevs.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-4 text-gray-500">
                    No developers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-4 gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded-lg border ${
                currentPage === i + 1
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">✏️ Edit Developer</h3>
            <input
              type="text"
              value={editDev.name}
              onChange={(e) => setEditDev({ ...editDev, name: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            />
            <input
              type="email"
              value={editDev.email}
              onChange={(e) => setEditDev({ ...editDev, email: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateDeveloper}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
function ManagersTab({ users, teams }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editMgr, setEditMgr] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const managersPerPage = 5;

  const filteredManagers = useMemo(() => {
    return users
      .filter((u) => u.role === "manager")
      .filter((mgr) => mgr.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [users, searchTerm]);

  const indexOfLast = currentPage * managersPerPage;
  const indexOfFirst = indexOfLast - managersPerPage;
  const currentManagers = filteredManagers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredManagers.length / managersPerPage);

  const handleEditClick = (mgr) => {
    setEditMgr({ ...mgr });
    setShowEditModal(true);
  };

  const handleUpdateManager = async () => {
    if (!editMgr.name || !editMgr.email) {
      alert("Please fill all fields!");
      return;
    }
    try {
      await api.put(`/users/${editMgr._id}`, editMgr);
      alert("✅ Manager updated!");
      setShowEditModal(false);
      setEditMgr(null);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to update manager");
    }
  };

  const handleDeleteManager = async (id) => {
    if (!window.confirm("⚠️ Delete this manager?")) return;
    try {
      await api.delete(`/users/${id}`);
      alert("🗑️ Manager deleted!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete manager");
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">🧑‍💼 Manager Management</h2>

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <input
          type="text"
          placeholder="🔍 Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-1/3"
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">📋 All Managers</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center border">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-2 px-4 border">Name</th>
                <th className="py-2 px-4 border">Email</th>
                <th className="py-2 px-4 border">Team</th>
                <th className="py-2 px-4 border">Developers</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentManagers.map((mgr) => {
                const team = teams.find((t) => t.manager?._id === mgr._id);
                return (
                  <tr key={mgr._id} className="border hover:bg-gray-50">
                    <td className="py-2 px-4 border">{mgr.name}</td>
                    <td className="py-2 px-4 border">{mgr.email}</td>
                    <td className="py-2 px-4 border">{team?.name || "—"}</td>
                    <td className="py-2 px-4 border">
                      {team?.members?.length > 0
                        ? team.members.map((m) => m.name).join(", ")
                        : "—"}
                    </td>
                    <td className="py-2 px-4 border flex justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(mgr)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteManager(mgr._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-xs"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {currentManagers.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-4 text-gray-500">
                    No managers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-center mt-4 gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded-lg border ${
                currentPage === i + 1
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">✏️ Edit Manager</h3>
            <input
              type="text"
              value={editMgr.name}
              onChange={(e) => setEditMgr({ ...editMgr, name: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            />
            <input
              type="email"
              value={editMgr.email}
              onChange={(e) => setEditMgr({ ...editMgr, email: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 w-full mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateManager}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

 function TransfersTab() {
  const [transfers, setTransfers] = useState([]);

  useEffect(() => {
    const fetchTransfers = async () => {
      try {
        const res = await api.get("/transfer-requests");
        setTransfers(res.data);
      } catch (err) {
        console.error("❌ Failed to fetch transfers:", err);
      }
    };
    fetchTransfers();
  }, []);

  const handleApprove = async (id) => {
    if (!window.confirm("Approve this request?")) return;
    try {
      await api.put(`/transfer-requests/${id}`, { status: "approved" });
      alert("✅ Approved!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("❌ Failed");
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this request?")) return;
    try {
      await api.put(`/transfer-requests/${id}`, { status: "rejected" });
      alert("❌ Rejected!");
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">🔄 Transfer Requests</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <table className="w-full text-sm text-center border">
          <thead className="bg-indigo-600 text-white">
            <tr>
              <th className="py-2 px-4 border">Developer</th>
              <th className="py-2 px-4 border">From Team</th>
              <th className="py-2 px-4 border">To Team</th>
              <th className="py-2 px-4 border">Status</th>
              <th className="py-2 px-4 border">Requested At</th>
              <th className="py-2 px-4 border">Approved At</th>
              <th className="py-2 px-4 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transfers.map((t) => (
              <tr key={t._id} className="border hover:bg-gray-50">
                <td className="py-2 px-4 border">{t.developer?.name}</td>
                <td className="py-2 px-4 border">{t.fromTeam?.name || "—"}</td>
                <td className="py-2 px-4 border">{t.toTeam?.name || "—"}</td>
                <td className="py-2 px-4 border capitalize">{t.status}</td>
                <td className="py-2 px-4 border">
                  {new Date(t.createdAt).toLocaleString()}
                </td>
                <td className="py-2 px-4 border">
                  {t.approvedAt
                    ? new Date(t.approvedAt).toLocaleString()
                    : "—"}
                </td>
                <td className="py-2 px-4 border flex justify-center gap-2">
                  {t.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleApprove(t._id)}
                        className="bg-green-500 text-white px-3 py-1 rounded"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(t._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded"
                      >
                        ❌ Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}


function ReportsTab() {
  const [reports, setReports] = useState([]);

  // 📡 Fetch all reports (you can adjust endpoint later)
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get("/reports"); // backend: GET /reports
      setReports(res.data);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    }
  };

  // 🧠 Derived columns
  const columns = useMemo(
    () => ["#", "Date", "Developer", "Manager", "Team", "Status", "Approved Time"],
    []
  );

  // 📄 Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Reports Summary", 14, 16);
    autoTable(doc, {
      head: [columns],
      body: reports.map((r, i) => [
        i + 1,
        new Date(r.date).toLocaleDateString(),
        r.developerName,
        r.managerName,
        r.teamName,
        r.status,
        r.approvedTime ? new Date(r.approvedTime).toLocaleTimeString() : "-",
      ]),
    });
    doc.save("reports.pdf");
  };

  // 📊 Export Excel
  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      reports.map((r, i) => ({
        "#": i + 1,
        Date: new Date(r.date).toLocaleDateString(),
        Developer: r.developerName,
        Manager: r.managerName,
        Team: r.teamName,
        Status: r.status,
        "Approved Time": r.approvedTime
          ? new Date(r.approvedTime).toLocaleTimeString()
          : "-",
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, worksheet, "Reports");
    XLSX.writeFile(wb, "reports.xlsx");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FiFileText className="text-blue-500" /> Reports
        </h2>
        <div className="flex gap-2">
          <button
            onClick={exportPDF}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Export PDF
          </button>
          <button
            onClick={exportExcel}
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
          >
            Export Excel
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <table className="min-w-full text-sm text-left border">
          <thead className="bg-gray-100">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-4 py-2 border">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-4">
                  No reports found.
                </td>
              </tr>
            ) : (
              reports.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border">{i + 1}</td>
                  <td className="px-4 py-2 border">
                    {new Date(r.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 border">{r.developerName}</td>
                  <td className="px-4 py-2 border">{r.managerName}</td>
                  <td className="px-4 py-2 border">{r.teamName}</td>
                  <td
                    className={`px-4 py-2 border font-semibold ${
                      r.status === "Approved"
                        ? "text-green-600"
                        : r.status === "Rejected"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {r.status}
                  </td>
                  <td className="px-4 py-2 border">
                    {r.approvedTime
                      ? new Date(r.approvedTime).toLocaleTimeString()
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function TasksTab({ tasks, setTasks, users }) {
  const [newTask, setNewTask] = useState({
    title: "",
    assigneeId: "",
    priority: "Medium",
    deadline: new Date(),
    status: "To Do",
  });

  // Handle Drag & Drop
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    // If moved between columns → update status
    if (source.droppableId !== destination.droppableId) {
      const updated = tasks.map((t) =>
        t._id === result.draggableId ? { ...t, status: destination.droppableId } : t
      );
      setTasks(updated);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.title) return alert("Task title required!");
    try {
      const res = await api.post("/tasks", newTask);
      setTasks((prev) => [...prev, res.data]);
      setNewTask({
        title: "",
        assigneeId: "",
        priority: "Medium",
        deadline: new Date(),
        status: "To Do",
      });
    } catch (err) {
      console.error("❌ Error adding task:", err);
      alert("Failed to add task");
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("⚠️ Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("❌ Error deleting task:", err);
      alert("Failed to delete task");
    }
  };

  const columns = ["To Do", "In Progress", "Done"];
  const priorities = { High: "text-red-600", Medium: "text-yellow-600", Low: "text-green-600" };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">✅ Task Management</h2>

      {/* ➕ Add Task Form */}
      <div className="bg-white p-6 rounded-lg shadow mb-10">
        <h3 className="text-lg font-semibold mb-4">➕ Add New Task</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Task title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="border border-gray-300 rounded-lg px-4 py-2"
          />
          <select
            value={newTask.assigneeId}
            onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            <option value="">Assign To</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <DatePicker
            selected={newTask.deadline}
            onChange={(date) => setNewTask({ ...newTask, deadline: date })}
            className="border border-gray-300 rounded-lg px-4 py-2 w-full"
          />
        </div>
        <button
          onClick={handleAddTask}
          className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          Add Task
        </button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((col) => (
            <Droppable key={col} droppableId={col}>
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="bg-gray-100 rounded-lg p-4 min-h-[400px]"
                >
                  <h3 className="text-lg font-semibold mb-3">{col}</h3>
                  {tasks
                    .filter((t) => t.status === col)
                    .map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided) => (
                          <div
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            ref={provided.innerRef}
                            className="bg-white p-4 rounded-lg shadow mb-3"
                          >
                            <h4 className="font-semibold">{task.title}</h4>
                            <p className={`text-sm ${priorities[task.priority]}`}>
                              Priority: {task.priority}
                            </p>
                            <p className="text-sm text-gray-600">
                              Assignee: {users.find((u) => u._id === task.assigneeId)?.name || "—"}
                            </p>
                            <p className="text-xs text-gray-500">
                              Deadline: {new Date(task.deadline).toLocaleDateString()}
                            </p>
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="mt-2 text-red-500 text-xs hover:underline"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </section>
  );
}


function CommunicationsTab() {
  const [projects, setProjects] = useState([]);
  const [comments, setComments] = useState({}); // { projectId: [{ text, author, date }] }
  const [newComment, setNewComment] = useState({});
  const [users, setUsers] = useState([]);

  // ✅ Fetch Projects & Users
  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch projects:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch users:", err);
    }
  };

  // ✅ Fetch Comments per Project
  const fetchComments = async (projectId) => {
    try {
      const res = await api.get(`/projects/${projectId}/comments`);
      setComments((prev) => ({ ...prev, [projectId]: res.data }));
    } catch (err) {
      console.error("❌ Failed to fetch comments:", err);
    }
  };

  // ✅ Add Comment
  const handleAddComment = async (projectId) => {
    const text = newComment[projectId];
    if (!text?.trim()) return alert("⚠️ Please write a comment");

    try {
      const res = await api.post(`/projects/${projectId}/comments`, { text });
      setComments((prev) => ({
        ...prev,
        [projectId]: [...(prev[projectId] || []), res.data],
      }));
      setNewComment((prev) => ({ ...prev, [projectId]: "" }));
    } catch (err) {
      console.error("❌ Failed to post comment:", err);
    }
  };

  // ✅ Detect @Mentions
  const parseMentions = (text) => {
    const mentionRegex = /@(\w+)/g;
    return text.replace(mentionRegex, (match, username) => {
      const user = users.find((u) => u.name.toLowerCase() === username.toLowerCase());
      return user ? `<span class="text-blue-600 font-semibold">@${user.name}</span>` : match;
    });
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">💬 Communication & Feedback</h2>
      <p className="text-gray-600 mb-8">
        Collaborate with your team, leave comments on projects, and mention members using <span className="font-semibold">@username</span>.
      </p>

      {projects.map((project) => (
        <div
          key={project._id}
          className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              📁 {project.name}
            </h3>
            <button
              onClick={() => fetchComments(project._id)}
              className="bg-indigo-600 text-white px-4 py-1 rounded hover:bg-indigo-700 transition"
            >
              🔄 Load Comments
            </button>
          </div>

          {/* Comments List */}
          <div className="max-h-64 overflow-y-auto border-t border-gray-200 pt-3 mb-4">
            {(comments[project._id] || []).length > 0 ? (
              comments[project._id].map((c, index) => (
                <div
                  key={index}
                  className="border-b border-gray-100 py-2 text-sm"
                >
                  <div
                    className="text-gray-800"
                    dangerouslySetInnerHTML={{ __html: parseMentions(c.text) }}
                  ></div>
                  <div className="text-gray-500 text-xs">
                    — {c.author?.name || "Unknown"} on{" "}
                    {new Date(c.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm italic">
                No comments yet. Start the conversation!
              </p>
            )}
          </div>

          {/* Add Comment */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment[project._id] || ""}
              onChange={(e) =>
                setNewComment((prev) => ({
                  ...prev,
                  [project._id]: e.target.value,
                }))
              }
              placeholder="Write a comment... use @username to mention"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring focus:ring-indigo-200"
            />
            <button
              onClick={() => handleAddComment(project._id)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              ➕ Add
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
function KPIsTab() {
  const [developerStats, setDeveloperStats] = useState([]);
  const [projectStats, setProjectStats] = useState([]);
  const [budgetStats, setBudgetStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        setLoading(true);

        const [tasksRes, projectsRes, usersRes] = await Promise.all([
          api.get("/api/tasks"),
          api.get("/api/projects"),
          api.get("/api/users"),
        ]);

        const tasks = tasksRes.data || [];
        const projects = projectsRes.data || [];
        const users = usersRes.data || [];

        // ✅ Developer Productivity Calculation
        const completedTasks = tasks.filter((t) => t.status === "Completed");
        const devMap = {};

        completedTasks.forEach((t) => {
          const week = getWeekNumber(new Date(t.completedAt || t.updatedAt));
          const user = users.find((u) => u._id === t.assignedTo);
          if (!user) return;

          const key = `${user.name}-${week}`;
          if (!devMap[key]) {
            devMap[key] = {
              name: user.name,
              week: `Week ${week}`,
              completed: 0,
            };
          }
          devMap[key].completed += 1;
        });

        setDeveloperStats(Object.values(devMap));

        // ✅ Project Health from backend (status field)
        const projectHealth = projects.map((p) => ({
          project: p.name,
          status: p.status || "Unknown",
        }));
        setProjectStats(projectHealth);

        // ✅ Budget vs Actual
        const budgets = projects
          .filter((p) => p.budget && p.actualCost)
          .map((p) => ({
            project: p.name,
            budget: p.budget,
            actual: p.actualCost,
          }));
        setBudgetStats(budgets);

        setLoading(false);
      } catch (err) {
        console.error("❌ KPI Fetch Error:", err);
        setLoading(false);
      }
    };

    fetchKPIs();
  }, []);

  if (loading) return <div className="p-6">⏳ Loading KPIs...</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">📊 KPIs / Performance Tracking</h2>

      {/* Developer Productivity */}
      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">👨‍💻 Developer Productivity (Tasks / Week)</h3>
        <DataTable
          columns={["Developer", "Week", "Completed Tasks"]}
          rows={developerStats.map((d) => [d.name, d.week, d.completed])}
        />
      </section>

      {/* Project Health */}
      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">📈 Project Health</h3>
        <DataTable
          columns={["Project", "Status"]}
          rows={projectStats.map((p) => [p.project, p.status])}
        />
      </section>

      {/* Budget vs Actual */}
      <section>
        <h3 className="text-lg font-semibold mb-3">💰 Budget vs Actual</h3>
        <DataTable
          columns={["Project", "Budget ($)", "Actual ($)", "Variance"]}
          rows={budgetStats.map((b) => {
            const variance = b.actual - b.budget;
            return [
              b.project,
              b.budget,
              b.actual,
              variance > 0 ? `+${variance}` : variance,
            ];
          })}
        />
      </section>
    </div>
  );
}

// 🧠 Helper component for clean tables
function SimpleTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="min-w-full">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-4 py-2 text-left">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t">
              {r.map((cell, j) => (
                <td key={j} className="px-4 py-2">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 📅 Helper: Week Number from Date
function getWeekNumber(date) {
  const firstJan = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - firstJan) / (24 * 60 * 60 * 1000));
  return Math.ceil((date.getDay() + 1 + days) / 7);
}
