// frontend/src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      alert("Password reset link sent to your email.");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Error sending reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1920&q=80')",
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative w-full max-w-md bg-white/20 backdrop-blur-2xl border border-white/30 shadow-2xl rounded-2xl p-8 z-10">
        <div className="text-center mb-6">
          <img
            src="https://cdn-icons-png.flaticon.com/512/561/561127.png"
            alt="Reset"
            className="w-14 h-14 mx-auto mb-2"
          />
          <h1 className="text-3xl font-bold text-white">Forgot Password</h1>
          <p className="text-gray-200 text-sm mt-1">
            Enter your email to receive a reset link
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            placeholder="Corporate Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-70"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="text-sm text-center text-gray-300 mt-6">
          Back to{" "}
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
