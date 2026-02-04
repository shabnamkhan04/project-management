// frontend/src/pages/RequestTransfer.jsx
import React, { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../contexts/AuthContext";

export default function RequestTransfer() {
  const { user } = useContext(AuthContext); // current logged-in user
  const [teams, setTeams] = useState([]);
  const [managers, setManagers] = useState([]);
  const [requests, setRequests] = useState([]);

  const [formData, setFormData] = useState({
    teamId: "",
    managerId: "",
    reason: "",
  });

  useEffect(() => {
    fetchTeams();
    fetchManagers();
    fetchRequests();
  }, []);

  const fetchTeams = async () => {
    try {
      const res = await api.get("/teams");
      setTeams(res.data);
    } catch (err) {
      console.error("Error fetching teams:", err);
    }
  };

  const fetchManagers = async () => {
    try {
      const res = await api.get("/users?role=manager");
      setManagers(res.data);
    } catch (err) {
      console.error("Error fetching managers:", err);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await api.get(`/transfer-requests?userId=${user.id}`);
      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.reason || !formData.teamId || !formData.managerId) {
      alert("Please fill all fields");
      return;
    }
    try {
      await api.post("/transfer-requests", {
        ...formData,
        userId: user.id,
        status: "Pending",
      });
      alert("Transfer request submitted successfully!");
      setFormData({ teamId: "", managerId: "", reason: "" });
      fetchRequests();
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Request for Transfer</h1>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block font-semibold mb-1">Reason</label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Write your reason for transfer..."
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Select Team</label>
          <select
            name="teamId"
            value={formData.teamId}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          >
            <option value="">-- Choose Team --</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Select Manager</label>
          <select
            name="managerId"
            value={formData.managerId}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          >
            <option value="">-- Choose Manager --</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit Request
        </button>
      </form>

      <h2 className="text-xl font-bold mt-8 mb-2">My Requests</h2>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Reason</th>
            <th className="border p-2">Team</th>
            <th className="border p-2">Manager</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req.id}>
              <td className="border p-2">{req.reason}</td>
              <td className="border p-2">{req.team?.name}</td>
              <td className="border p-2">{req.manager?.name}</td>
              <td className="border p-2">{req.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
