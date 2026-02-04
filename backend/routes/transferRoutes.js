import express from "express";
import {
  getTransferRequests,
  requestTransfer,
  approveTransfer,
  rejectTransfer
} from "../controllers/transferController.js";

const router = express.Router();

router.get("/", getTransferRequests);
router.post("/", requestTransfer);
router.put("/:id/approve", approveTransfer);
router.put("/:id/reject", rejectTransfer);

export default router;
