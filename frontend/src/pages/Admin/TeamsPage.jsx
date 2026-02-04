// frontend/src/pages/Admin/TeamsPage.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTeam, setNewTeam] = useState({
    name: "",
    managerId: "",
    memberIds: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [teamRes, userRes] = await Promise.all([
        api.get("/teams"),
        api.get("/users"),
      ]);
      setTeams(teamRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.error("❌ Error loading teams:", err);
    }
  }

  async function selectTeam(teamId) {
    const team = teams.find((t) => t._id === teamId);
    setSelectedTeam(team);
    try {
      const res = await api.get(`/tasks?teamId=${teamId}`);
      setTasks(res.data);
    } catch {
      setTasks([]);
    }
  }

  async function handleCreateTeam() {
    if (!newTeam.name || !newTeam.managerId || newTeam.memberIds.length === 0) {
      alert("Please fill all fields");
      return;
    }
    try {
      await api.post("/teams", newTeam);
      alert("✅ Team created!");
      setNewTeam({ name: "", managerId: "", memberIds: [] });
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to create team");
    }
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">🏢 Teams Management</h1>

      {/* Create Team */}
      <div className="bg-white p-6 rounded-lg shadow mb-10">
        <h2 className="text-xl font-semibold mb-4">Create New Team</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Team Name"
            value={newTeam.name}
            onChange={(e) =>
              setNewTeam({ ...newTeam, name: e.target.value })
            }
            className="border rounded-lg px-4 py-2 flex-1"
          />
          <select
            value={newTeam.managerId}
            onChange={(e) =>
              setNewTeam({ ...newTeam, managerId: e.target.value })
            }
            className="border rounded-lg px-4 py-2 flex-1"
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

          <select
            multiple
            value={newTeam.memberIds}
            onChange={(e) =>
              setNewTeam({
                ...newTeam,
                memberIds: Array.from(e.target.selectedOptions, (o) => o.value),
              })
            }
            className="border rounded-lg px-4 py-2 flex-1 h-32"
          >
            {users
              .filter((u) => u.role === "developer")
              .map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
          </select>

          <button
            onClick={handleCreateTeam}
            className="bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-gray-900"
          >
            Create Team
          </button>
        </div>
      </div>

      {/* Teams List */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Teams List</h2>
        <table className="w-full border">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-2 px-4">Name</th>
              <th className="py-2 px-4">Manager</th>
              <th className="py-2 px-4">Members</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr
                key={team._id}
                className="border-t cursor-pointer hover:bg-gray-100"
                onClick={() => selectTeam(team._id)}
              >
                <td className="py-2 px-4">{team.name}</td>
                <td className="py-2 px-4">{team.manager?.name}</td>
                <td className="py-2 px-4">{team.members?.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Team */}
      {selectedTeam && (
        <div className="bg-white p-6 rounded-lg shadow mt-8">
          <h2 className="text-xl font-semibold mb-4">
            Team Details: {selectedTeam.name}
          </h2>
          <p><b>Manager:</b> {selectedTeam.manager?.name}</p>
          <p><b>Developers:</b></p>
          <ul className="list-disc pl-5">
            {selectedTeam.members?.map((m) => (
              <li key={m._id}>{m.name}</li>
            ))}
          </ul>
          <h3 className="mt-4 font-semibold">Assigned Tasks:</h3>
          <ul className="list-disc pl-5">
            {tasks.map((t) => (
              <li key={t._id}>
                {t.title} - <b>{t.status}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
