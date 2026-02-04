import React from "react";
import { Pencil, Trash2 } from "lucide-react";

/**
 * 📊 Reusable Data Table Component
 * 
 * @param {Array} columns - Array of column objects { key, title, render? }
 * @param {Array} data - Table data
 * @param {Function} onEdit - Called when edit button clicked
 * @param {Function} onDelete - Called when delete button clicked
 * @param {Boolean} actions - Show action buttons or not
 */
export default function DataTable({
  columns = [],
  data = [],
  onEdit,
  onDelete,
  actions = false,
}) {
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-200 bg-white rounded-2xl">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((col, i) => (
              <th
                key={i}
                className="text-left px-4 py-2 text-sm font-semibold text-gray-700 border-b"
              >
                {col.title}
              </th>
            ))}
            {actions && (
              <th className="text-center px-4 py-2 text-sm font-semibold text-gray-700 border-b">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {safeData.length > 0 ? (
            safeData.map((row, i) => (
              <tr
                key={i}
                className={`hover:bg-gray-50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
              >
                {columns.map((col, ci) => (
                  <td key={ci} className="px-4 py-2 text-sm border-b">
                    {col.render ? col.render(row) : row[col.key] ?? "-"}
                  </td>
                ))}
                {actions && (
                  <td className="px-4 py-2 text-center border-b">
                    <div className="flex justify-center gap-3">
                      {onEdit && (
                        <button
                          className="text-indigo-600 hover:text-indigo-800"
                          title="Edit"
                          onClick={() => onEdit(row)}
                        >
                          <Pencil size={18} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          className="text-red-500 hover:text-red-700"
                          title="Delete"
                          onClick={() => onDelete(row)}
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length + (actions ? 1 : 0)}
                className="text-center text-gray-500 py-4 text-sm"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
