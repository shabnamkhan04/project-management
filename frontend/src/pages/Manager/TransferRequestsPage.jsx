import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiCheckCircle,
  FiXCircle,
  FiRefreshCcw,
  FiUserCheck,
  FiUserX,
} from "react-icons/fi";

export default function TransferRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const role = "manager"; // 👈 change this to "admin" when used on admin panel

  // ✅ Fetch all transfer requests
  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/transfer-requests");
      setRequests(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch transfer requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // ✅ Approve based on role
  const handleApprove = async (id) => {
    try {
      const endpoint =
        role === "admin"
          ? `http://localhost:5000/api/transfer-requests/${id}/approve-admin`
          : `http://localhost:5000/api/transfer-requests/${id}/approve-manager`;

      await axios.put(endpoint);
      fetchRequests();
    } catch (err) {
      alert("Error approving request");
    }
  };

  // ✅ Reject based on role
  const handleReject = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/transfer-requests/${id}/reject`,
        { role }
      );
      fetchRequests();
    } catch (err) {
      alert("Error rejecting request");
    }
  };

  if (loading)
    return <p className="p-4 text-gray-600">Loading transfer requests...</p>;
  if (error) return <p className="text-red-500 p-4">{error}</p>;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-indigo-700 flex items-center gap-2">
          <FiUserCheck /> Transfer Requests
        </h2>
        <button
          onClick={fetchRequests}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          <FiRefreshCcw /> Refresh
        </button>
      </div>

      {/* Table */}
      {requests.length === 0 ? (
        <p>No transfer requests found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-md">
            <thead className="bg-indigo-100 text-indigo-700">
              <tr>
                <th className="py-3 px-4 text-left">#</th>
                <th className="py-3 px-4 text-left">Employee</th>
                <th className="py-3 px-4 text-left">From Project</th>
                <th className="py-3 px-4 text-left">To Project</th>
                <th className="py-3 px-4 text-left">Admin Status</th>
                <th className="py-3 px-4 text-left">Manager Status</th>
                <th className="py-3 px-4 text-left">Overall</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req, i) => (
                <tr
                  key={req._id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="py-3 px-4">{i + 1}</td>
                  <td className="py-3 px-4 font-medium">
                    {req.employeeName}
                  </td>
                  <td className="py-3 px-4">{req.fromProject}</td>
                  <td className="py-3 px-4">{req.toProject}</td>

                  {/* Admin Status */}
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        req.adminStatus === "approved"
                          ? "bg-green-100 text-green-700"
                          : req.adminStatus === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {req.adminStatus}
                    </span>
                  </td>

                  {/* Manager Status */}
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        req.managerStatus === "approved"
                          ? "bg-green-100 text-green-700"
                          : req.managerStatus === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {req.managerStatus}
                    </span>
                  </td>

                  {/* Overall */}
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 text-sm font-semibold rounded-full ${
                        req.overallStatus === "approved"
                          ? "bg-green-200 text-green-800"
                          : req.overallStatus === "rejected"
                          ? "bg-red-200 text-red-800"
                          : "bg-yellow-200 text-yellow-800"
                      }`}
                    >
                      {req.overallStatus}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      onClick={() => handleApprove(req._id)}
                      disabled={
                        (role === "manager" &&
                          req.adminStatus !== "approved") ||
                        req[`${role}Status`] === "approved"
                      }
                      className={`p-2 rounded-full ${
                        (role === "manager" &&
                          req.adminStatus !== "approved") ||
                        req[`${role}Status`] === "approved"
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-green-600 hover:bg-green-50"
                      }`}
                    >
                      <FiCheckCircle size={18} />
                    </button>

                    <button
                      onClick={() => handleReject(req._id)}
                      disabled={req[`${role}Status`] === "rejected"}
                      className={`p-2 rounded-full ${
                        req[`${role}Status`] === "rejected"
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-red-600 hover:bg-red-50"
                      }`}
                    >
                      <FiXCircle size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
