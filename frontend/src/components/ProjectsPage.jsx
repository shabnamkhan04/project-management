import React, { useState } from "react";
import CreateProjectForm from "./projects/CreateProjectForm";

export default function ProjectsPage({ users, projects }) {
  const [tab, setTab] = useState("create");

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">📁 Projects Master</h2>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => setTab("create")}
          className={`pb-2 font-semibold ${
            tab === "create" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-gray-500"
          }`}
        >
          Create Project
        </button>
        <button
          onClick={() => setTab("list")}
          className={`pb-2 font-semibold ${
            tab === "list" ? "border-b-2 border-indigo-500 text-indigo-600" : "text-gray-500"
          }`}
        >
          Project List
        </button>
      </div>

      {/* Tab Content */}
      {tab === "create" && <CreateProjectForm users={users} />}
      {tab === "list" && (
        <div>
          <h3 className="text-lg font-semibold mb-4">All Projects</h3>
          <ul className="space-y-2">
            {projects.map((p) => (
              <li key={p._id} className="border p-3 rounded">
                <strong>{p.name}</strong> — {p.managerName}  
                <span className="text-sm text-gray-500 ml-2">
                  {p.developers?.length} developers
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
