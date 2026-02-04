import express from "express";
import TransferRequest from "../models/TransferRequest.js";

const router = express.Router();

// ✅ Get all requests
router.get("/", async (req, res) => {
  try {
    const requests = await TransferRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transfer requests", error });
  }
});

// ✅ Create new request
router.post("/", async (req, res) => {
  try {
    const { employeeName, fromProject, toProject } = req.body;
    const newReq = new TransferRequest({ employeeName, fromProject, toProject });
    await newReq.save();
    res.status(201).json(newReq);
  } catch (error) {
    res.status(400).json({ message: "Error creating request", error });
  }
});

// ✅ Approve by Admin
router.put("/:id/approve-admin", async (req, res) => {
  try {
    const reqData = await TransferRequest.findById(req.params.id);
    if (!reqData) return res.status(404).json({ message: "Request not found" });

    reqData.adminStatus = "approved";
    await reqData.save();

    res.json({ message: "Admin approved", request: reqData });
  } catch (error) {
    res.status(400).json({ message: "Error approving by admin", error });
  }
});

// ✅ Approve by Manager (only if admin approved)
router.put("/:id/approve-manager", async (req, res) => {
  try {
    const reqData = await TransferRequest.findById(req.params.id);
    if (!reqData) return res.status(404).json({ message: "Request not found" });

    if (reqData.adminStatus !== "approved") {
      return res
        .status(400)
        .json({ message: "Admin approval required before manager approval." });
    }

    reqData.managerStatus = "approved";
    await reqData.save();

    res.json({ message: "Manager approved", request: reqData });
  } catch (error) {
    res.status(400).json({ message: "Error approving by manager", error });
  }
});

// ✅ Reject (by either admin or manager)
router.put("/:id/reject", async (req, res) => {
  try {
    const { role } = req.body; // e.g., 'admin' or 'manager'
    const reqData = await TransferRequest.findById(req.params.id);
    if (!reqData) return res.status(404).json({ message: "Request not found" });

    if (role === "admin") reqData.adminStatus = "rejected";
    else if (role === "manager") reqData.managerStatus = "rejected";
    else return res.status(400).json({ message: "Invalid role" });

    await reqData.save();
    res.json({ message: `${role} rejected`, request: reqData });
  } catch (error) {
    res.status(400).json({ message: "Error rejecting request", error });
  }
});

export default router;
