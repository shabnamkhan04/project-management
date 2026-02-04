import React from "react";
import { Home, Users, FolderKanban } from "lucide-react";

export default function Sidebar({ active, setActive }) {
  const menus = [
    { key: "dashboard", label: "Dashboard", icon: <Home size={18} /> },
    { key: "users", label: "Users", icon: <Users size={18} /> },
    { key: "projects", label: "Projects", icon: <FolderKanban size={18} /> },
  ];

  return (
    <aside className="w-64 bg-white border-r flex flex-col p-4">
      <h1 className="text-xl font-bold mb-6 text-indigo-600">Admin Panel</h1>
      <nav className="flex flex-col gap-2">
        {menus.map((m) => (
          <button
            key={m.key}
            onClick={() => setActive(m.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-left ${
              active === m.key
                ? "bg-indigo-600 text-white"
                : "hover:bg-gray-100 text-gray-700"
            }`}
          >
            {m.icon}
            {m.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
