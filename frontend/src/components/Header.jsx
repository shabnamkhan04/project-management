import React from "react";

export default function Header({ title, user, searchValue, setSearchValue, showSearch }) {
  return (
    <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
      <h2 className="text-2xl font-semibold">{title}</h2>

      {showSearch && (
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <input
            type="text"
            placeholder="Search..."
            className="border rounded-lg px-3 py-2 w-64"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <div className="flex items-center gap-2 text-gray-600">
            <span className="font-medium">{user?.name || "Admin"}</span>
          </div>
        </div>
      )}
    </header>
  );
}
