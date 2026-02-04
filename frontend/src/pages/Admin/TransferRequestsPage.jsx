// frontend/src/pages/Admin/TransferRequestsPage.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";

export default function TransferRequestsPage() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    loadTransfers();
  }, []);

  async function loadTransfers() {
    try {
      const res = await api.get("/transfer-requests");
      setRequests(res.data);
    } catch (err) {
      console.error("Error loading transfer requests:", err);
    }
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">🔄 Transfer Requests</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <table className="w-full border">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-2 px-4">Developer</th>
              <th className="py-2 px-4">From Team</th>
              <th className="py-2 px-4">To Team</th>
              <th className="py-2 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id} className="border-t text-center">
                <td className="py-2 px-4">{r.developer?.name}</td>
                <td className="py-2 px-4">{r.fromTeam?.name}</td>
                <td className="py-2 px-4">{r.toTeam?.name}</td>
                <td className="py-2 px-4">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
