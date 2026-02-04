const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');

// GET /api/search?q=...
router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);

  // search users by name, email, empId and projects by name
  try {
    const userMatch = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { empId: { $regex: q, $options: 'i' } }
      ]
    }).populate('projects');

    const projectMatch = await Project.find({
      name: { $regex: q, $options: 'i' }
    });

    // normalize results so frontend can render both
    const users = userMatch.map(u => ({ type: 'user', ...u.toObject() }));
    const projects = projectMatch.map(p => ({ type: 'project', ...p.toObject() }));

    res.json([...users, ...projects]);
  } catch (e) {
    console.error(e);
    res.status(500).send('Server error');
  }
});

module.exports = router;
