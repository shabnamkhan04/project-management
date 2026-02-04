import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import api from "../../services/api";

export default function CreateProjectForm({ users }) {
  const managers = users.filter((u) => u.role === "manager");
  const developers = users.filter((u) => u.role === "developer");

  const [form, setForm] = useState({
    name: "",
    description: "",
    createdAt: new Date(),
    deliveryDate: null,
    managerId: "",
    developerIds: [],
    teamName: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      const res = await api.post("/api/projects", payload);
      alert("✅ Project created successfully!");
      console.log("📦 Project:", res.data);
    } catch (err) {
      console.error("❌ Project creation failed:", err);
      alert(err.response?.data?.message || "Failed to create project");
    }
  };

  const toggleDeveloper = (id) => {
    setForm((prev) => ({
      ...prev,
      developerIds: prev.developerIds.includes(id)
        ? prev.developerIds.filter((d) => d !== id)
        : [...prev.developerIds, id],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block mb-1 font-medium">Project Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          className="w-full border rounded p-2"
        />
      </div>

      <div>
        <label className="block mb-1 font-medium">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded p-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 font-medium">Created At</label>
          <DatePicker
            selected={form.createdAt}
            onChange={(date) => setForm({ ...form, createdAt: date })}
            className="w-full border rounded p-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Delivery Date</label>
          <DatePicker
            selected={form.deliveryDate}
            onChange={(date) => setForm({ ...form, deliveryDate: date })}
            className="w-full border rounded p-2"
          />
        </div>
      </div>

      <div>
        <label className="block mb-1 font-medium">Assign Manager</label>
        <select
          value={form.managerId}
          onChange={(e) => setForm({ ...form, managerId: e.target.value })}
          required
          className="w-full border rounded p-2"
        >
          <option value="">Select Manager</option>
          {managers.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} ({m.empId})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-1 font-medium">
          Assign Developers ({form.developerIds.length})
        </label>
        <div className="border rounded p-2 max-h-40 overflow-y-auto">
          {developers.map((d) => (
            <label key={d._id} className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={form.developerIds.includes(d._id)}
                onChange={() => toggleDeveloper(d._id)}
              />
              <span>
                {d.name} ({d.empId})
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block mb-1 font-medium">Team Name</label>
        <input
          type="text"
          value={form.teamName}
          onChange={(e) => setForm({ ...form, teamName: e.target.value })}
          placeholder="Enter team name"
          className="w-full border rounded p-2"
        />
      </div>

      <button
        type="submit"
        className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700"
      >
        Create Project
      </button>
    </form>
  );
}
