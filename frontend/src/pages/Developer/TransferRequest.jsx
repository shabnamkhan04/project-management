import React, { useState } from "react";
import { createTransfer } from "../../services/api";

export default function TransferRequest() {
  const [fromProject, setFrom] = useState("");
  const [toProject, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTransfer({ fromProject, toProject, reason });
      setMsg("✅ Transfer request submitted successfully!");
      setFrom("");
      setTo("");
      setReason("");
    } catch (err) {
      setMsg("❌ Failed to submit request");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Request Project Transfer</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="From Project ID"
          className="border p-2 rounded w-full"
          value={fromProject}
          onChange={(e) => setFrom(e.target.value)}
        />
        <input
          type="text"
          placeholder="To Project ID"
          className="border p-2 rounded w-full"
          value={toProject}
          onChange={(e) => setTo(e.target.value)}
        />
        <textarea
          placeholder="Reason"
          className="border p-2 rounded w-full"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit Request
        </button>
      </form>
      {msg && <p className="mt-4 text-sm">{msg}</p>}
    </div>
  );
}
