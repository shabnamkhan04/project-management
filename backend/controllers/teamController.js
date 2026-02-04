import Team from "../models/Team.js";

export const getTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("manager", "name email")
      .populate("members", "name email role");
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch teams", error: err.message });
  }
};

export const createTeam = async (req, res) => {
  try {
    const { name, managerId } = req.body;
    const team = new Team({ name, manager: managerId });
    await team.save();
    res.status(201).json(team);
  } catch (err) {
    res.status(400).json({ message: "Failed to create team", error: err.message });
  }
};
