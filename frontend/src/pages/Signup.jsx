// frontend/src/pages/Signup.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    empId: "",
    role: "developer",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await api.post("api/auth/signup", form);
      setMessage({ text: "Account created successfully! Redirecting...", type: "success" });
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setMessage({
        text: err.response?.data?.msg || err.response?.data?.message || "Signup failed!",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 relative"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1920&q=80')",
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative w-full max-w-md bg-white/20 backdrop-blur-2xl border border-white/30 shadow-2xl rounded-2xl p-8 z-10">
        <div className="text-center mb-6">
          <img
            src="https://cdn-icons-png.flaticon.com/512/906/906343.png"
            alt="Logo"
            className="w-14 h-14 mx-auto mb-2"
          />
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-gray-200 text-sm mt-1">
            Join our project management system
          </p>
        </div>

        {message.text && (
          <div
            className={`p-3 mb-4 rounded-lg text-center ${
              message.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            name="email"
            placeholder="Corporate Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            name="empId"
            placeholder="Employee ID"
            value={form.empId}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="password"
            name="password"
            placeholder="Create Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          />
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="developer">Developer</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-70"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-center text-gray-300 mt-6">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-indigo-300 hover:text-white underline"
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
}
