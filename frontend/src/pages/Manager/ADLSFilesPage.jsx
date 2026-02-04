import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiUpload, FiTrash2, FiRefreshCcw, FiFileText } from "react-icons/fi";

export default function ADLSFilesPage() {
  const [files, setFiles] = useState([]);
  const [fileName, setFileName] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedContent, setSelectedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const API_URL = "http://localhost:5000/api/adls";

  // ✅ Fetch all files from ADLS
  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/list`);
      setFiles(res.data.files || []);
      setMessage("");
    } catch (err) {
      setMessage("❌ Failed to load files.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // ✅ Upload a file
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!fileName || !fileContent) {
      setMessage("⚠️ Please enter file name and content.");
      return;
    }
    try {
      setLoading(true);
      await axios.post(`${API_URL}/upload`, { fileName, content: fileContent });
      setMessage(`✅ File '${fileName}' uploaded successfully!`);
      setFileName("");
      setFileContent("");
      fetchFiles();
    } catch (err) {
      setMessage("❌ Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Read file content
  const handleReadFile = async (name) => {
    try {
      setSelectedFile(name);
      const res = await axios.get(`${API_URL}/read/${name}`);
      setSelectedContent(res.data.content);
      setMessage("");
    } catch (err) {
      setMessage("❌ Failed to read file.");
    }
  };

  // ✅ Delete a file
  const handleDeleteFile = async (name) => {
    if (!window.confirm(`Are you sure you want to delete '${name}'?`)) return;
    try {
      await axios.delete(`${API_URL}/delete/${name}`);
      setMessage(`🗑️ Deleted '${name}' successfully.`);
      fetchFiles();
    } catch (err) {
      setMessage("❌ Delete failed.");
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-indigo-700">ADLS File Management</h2>
        <button
          onClick={fetchFiles}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          <FiRefreshCcw /> Refresh
        </button>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white p-4 rounded-lg shadow-md mb-8 border border-gray-200"
      >
        <h3 className="text-lg font-medium text-gray-700 mb-4 flex items-center gap-2">
          <FiUpload /> Upload New File
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="Enter file name (e.g. report.txt)"
            className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
          />
          <textarea
            value={fileContent}
            onChange={(e) => setFileContent(e.target.value)}
            placeholder="Enter file content..."
            rows={3}
            className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
          ></textarea>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-4 px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {/* Files List */}
      <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-lg font-medium text-gray-700 mb-4 flex items-center gap-2">
          <FiFileText /> Files in ADLS
        </h3>

        {loading ? (
          <p className="text-gray-500">Loading files...</p>
        ) : files.length === 0 ? (
          <p className="text-gray-500">No files found.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {files.map((name) => (
              <li
                key={name}
                className="flex justify-between items-center py-3 hover:bg-gray-50 transition"
              >
                <span className="text-gray-800">{name}</span>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleReadFile(name)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDeleteFile(name)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* File Preview */}
      {selectedFile && (
        <div className="mt-6 bg-gray-50 border border-gray-300 rounded-lg p-4">
          <h4 className="font-semibold text-indigo-700 mb-2">
            📄 {selectedFile}
          </h4>
          <pre className="bg-white p-3 rounded border border-gray-200 overflow-auto text-sm text-gray-700 max-h-64">
            {selectedContent}
          </pre>
        </div>
      )}

      {/* Message */}
      {message && (
        <p
          className={`mt-4 text-sm font-medium ${
            message.includes("❌") ? "text-red-600" : "text-green-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
