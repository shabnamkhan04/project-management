import React, { useEffect, useState } from "react";

export default function UserForm({ onSubmit, initialData }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "developer",
    empId: "",
    team: "",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || "",
        email: initialData.email || "",
        role: initialData.role || "developer",
        empId: initialData.empId || "",
        team: initialData.team || "",
      });
    } else {
      setForm({
        name: "",
        email: "",
        role: "developer",
        empId: "",
        team: "",
      });
    }
  }, [initialData]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
    // Reset only if adding new user
    if (!initialData) {
      setForm({
        name: "",
        email: "",
        role: "developer",
        empId: "",
        team: "",
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white rounded-lg shadow-md"
    >
      <input
        type="text"
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Full Name"
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="email"
        name="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Email"
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="text"
        name="empId"
        value={form.empId}
        onChange={handleChange}
        placeholder="Employee ID"
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="text"
        name="team"
        value={form.team}
        onChange={handleChange}
        placeholder="Team"
        className="border rounded-lg px-3 py-2"
      />

      <select
        name="role"
        value={form.role}
        onChange={handleChange}
        className="border rounded-lg px-3 py-2"
      >
        <option value="developer">Developer</option>
        <option value="manager">Manager</option>
        <option value="admin">Admin</option>
      </select>

      <button
        type="submit"
        className="bg-indigo-600 text-white rounded-lg px-4 py-2 hover:bg-indigo-700 transition"
      >
        {initialData ? "Update User" : "Add User"}
      </button>
    </form>
  );
}
