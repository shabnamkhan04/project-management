import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import api from "../services/api";

export default function Login() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("🧠 Logging in with:", { email, password });

      // ✅ Corrected API path
      const res = await api.post("/api/auth/login", { email, password });

      console.log("✅ Login response:", res.data);
      console.log("✅ Login response user:", res.data.user);

      // ✅ Store user in context
      login({
        user: res.data.user,
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });

      // ✅ Role-based navigation
      const role = res.data.user.role?.toLowerCase();
      console.log("role---", role);

      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "manager") navigate("/manager/dashboard");
      else if (role === "developer") navigate("/developer/dashboard");
      else navigate("/unauthorized");
    } catch (err) {
      console.error("💥 Login error:", err.response || err.message);
      alert(
        err.response?.data?.message || "Invalid credentials. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 relative"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1920&q=80')",
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Login Card */}
      <div className="relative w-full max-w-md bg-white/20 backdrop-blur-2xl border border-white/30 shadow-2xl rounded-2xl p-8 z-10">
        {/* Logo + Title */}
        <div className="text-center mb-6">
          <img
            src="https://cdn-icons-png.flaticon.com/512/906/906343.png"
            alt="Logo"
            className="w-16 h-16 mx-auto mb-3 drop-shadow-md"
          />
          <h1 className="text-3xl font-bold text-white tracking-wide">
            Project Management
          </h1>
          <p className="text-sm text-gray-200 mt-1">
            Sign in to continue to your dashboard
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-100 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your corporate email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-100 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300/50 rounded-lg bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-sm text-indigo-200 hover:text-white underline transition"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Signup */}
        <div className="mt-6 text-center text-gray-200">
          <p className="text-sm">
            Don’t have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="text-indigo-300 hover:text-white underline"
            >
              Create Account
            </button>
          </p>
        </div>

        {/* Footer */}
        <p className="text-sm text-center text-gray-400 mt-6">
          © {new Date().getFullYear()} Project Management System
        </p>
      </div>
    </div>
  );
}
