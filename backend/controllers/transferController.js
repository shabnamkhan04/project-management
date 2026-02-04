import TransferRequest from "../models/TransferRequest.js";
import Team from "../models/Team.js";
import User from "../models/User.js";

export const getTransferRequests = async (req, res) => {
  try {
    const requests = await TransferRequest.find({ status: "pending" })
      .populate("developer", "name email")
      .populate("fromTeam", "name")
      .populate("toTeam", "name");
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch transfer requests", error: err.message });
  }
};

export const requestTransfer = async (req, res) => {
  try {
    const { developerId, toTeamId } = req.body;
    const developer = await User.findById(developerId);
    if (!developer) return res.status(404).json({ message: "Developer not found" });

    const fromTeam = developer.team || null;
    const newRequest = new TransferRequest({
      developer: developerId,
      fromTeam,
      toTeam: toTeamId
    });
    await newRequest.save();
    res.status(201).json(newRequest);
  } catch (err) {
    res.status(400).json({ message: "Failed to create request", error: err.message });
  }
};

export const approveTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await TransferRequest.findById(id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    // ✅ Update developer’s team
    await User.findByIdAndUpdate(request.developer, { team: request.toTeam });

    // ✅ Add member to new team
    await Team.findByIdAndUpdate(request.toTeam, {
      $addToSet: { members: request.developer }
    });

    // ✅ Remove from old team
    if (request.fromTeam) {
      await Team.findByIdAndUpdate(request.fromTeam, {
        $pull: { members: request.developer }
      });
    }

    request.status = "approved";
    await request.save();

    res.json({ message: "Transfer approved", request });
  } catch (err) {
    res.status(400).json({ message: "Approval failed", error: err.message });
  }
};

export const rejectTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await TransferRequest.findById(id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "rejected";
    await request.save();

    res.json({ message: "Transfer rejected", request });
  } catch (err) {
    res.status(400).json({ message: "Rejection failed", error: err.message });
  }
};
