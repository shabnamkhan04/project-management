import React, { useEffect, useState } from "react";
import api from "../services/api"; // ✅ make sure you have a common api.js axios instance

export default function KPIsTab() {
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
function DataTable({ columns, rows }) {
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
