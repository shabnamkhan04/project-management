import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import TransferRequest from "../pages/Developer/TransferRequest";
import ManageTransfers from "../pages/Manager/ManageTransfers";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Developer route */}
      <Route
        path="/developer/transfer"
        element={
          <ProtectedRoute role="developer">
            <TransferRequest />
          </ProtectedRoute>
        }
      />
      {/* Manager route */}
      <Route
        path="/manager/transfers"
        element={
          <ProtectedRoute role="manager">
            <ManageTransfers />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
