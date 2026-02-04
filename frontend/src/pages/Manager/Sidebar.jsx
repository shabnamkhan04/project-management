import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="w-64 bg-gray-800 text-white h-screen p-4">
      <h2 className="text-lg font-bold mb-6">Dashboard</h2>
      <nav className="space-y-2">
        {/* Existing Links */}
        <Link to="/dashboard" className="block hover:bg-gray-700 p-2 rounded">
          Home
        </Link>

        {/* Developer Links */}
        <Link
          to="/developer/transfer"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Transfer Request
        </Link>

        {/* Manager Links */}
        <Link
          to="/manager/transfers"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Manage Transfers
        </Link>
      </nav>
    </div>
  );
}
