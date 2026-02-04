import express from "express";
import Project from "../models/Project.js";

const router = express.Router();

// ✅ Get all projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("manager")
      .populate("developers");
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching projects" });
  }
});

// ✅ Create project
router.post("/", async (req, res) => {
  try {
    const project = new Project(req.body);
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating project" });
  }
});

export default router;
