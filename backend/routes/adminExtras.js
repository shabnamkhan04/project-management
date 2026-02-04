const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const TransferRequest = require('../models/TransferRequest'); // create model below

// 🔍 Search API — find users by name, empId, or manager/project name
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.json([]);

    // Find users whose name or empId match
    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { empId: { $regex: query, $options: 'i' } },
        { role: { $regex: query, $options: 'i' } }
      ]
    });

    // Optionally get project info for each user
    const projects = await Project.find();

    const enriched = users.map(u => {
      const project = projects.find(p => p.members?.includes(u._id.toString()));
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        empId: u.empId,
        role: u.role,
        project: project ? project.name : 'Unassigned',
        manager: project ? project.managerName || 'N/A' : 'N/A'
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Search failed' });
  }
});

// 📨 Create transfer request
router.post('/transfer-requests', async (req, res) => {
  try {
    const { employeeId, currentProject, requestedProject, reason } = req.body;
    const request = await TransferRequest.create({
      employeeId,
      currentProject,
      requestedProject,
      reason,
      status: 'Pending'
    });
    res.json(request);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Transfer request failed' });
  }
});

// 📋 Get all transfer requests (for admin view)
router.get('/transfer-requests', async (req, res) => {
  const list = await TransferRequest.find().sort({ createdAt: -1 });
  res.json(list);
});

module.exports = router;
