import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444"];

export default function DashboardHome() {
  const projectData = [
    { name: "Completed", value: 25 },
    { name: "In Progress", value: 10 },
    { name: "Pending", value: 5 },
    { name: "Delayed", value: 3 },
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-indigo-700">
        Dashboard Overview
      </h2>
      <div className="bg-white p-6 rounded-xl shadow">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={projectData} cx="50%" cy="50%" outerRadius={100} dataKey="value">
              {projectData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
