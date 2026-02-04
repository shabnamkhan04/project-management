import React, { useEffect, useState } from "react";
import { getTransfers, updateTransferStatus } from "../../services/api";

export default function ManageTransfers() {
  const [requests, setRequests] = useState([]);

  const loadRequests = async () => {
    const res = await getTransfers();
    setRequests(res.data);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleAction = async (id, status) => {
    await updateTransferStatus(id, status);
    loadRequests();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Manage Transfer Requests</h2>
      <table className="min-w-full border border-gray-300 rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Developer</th>
            <th className="border p-2">From</th>
            <th className="border p-2">To</th>
            <th className="border p-2">Reason</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r._id}>
              <td className="border p-2">{r.developer?.name}</td>
              <td className="border p-2">{r.fromProject?.name}</td>
              <td className="border p-2">{r.toProject?.name}</td>
              <td className="border p-2">{r.reason}</td>
              <td className="border p-2">{r.status}</td>
              <td className="border p-2">
                {r.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleAction(r._id, "approved")}
                      className="bg-green-500 text-white px-3 py-1 rounded mr-2"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(r._id, "rejected")}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
