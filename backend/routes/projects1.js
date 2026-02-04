const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendToUser } = require('../socket');

// create project (admin or manager)
router.post('/', auth(['admin','manager']), async (req,res)=>{
  const { name, description, managers = [], developers = [] } = req.body;
  const project = new Project({ name, description, managers, developers });
  await project.save();
  await User.updateMany({ _id: { $in: managers } }, { $addToSet: { projects: project._id } });
  await User.updateMany({ _id: { $in: developers } }, { $addToSet: { projects: project._id } });
  for (const m of managers) sendToUser(m, 'notification', { text: `You were assigned as manager to project ${project.name}` });
  for (const d of developers) sendToUser(d, 'notification', { text: `You were added to project ${project.name}` });
  res.json(project);
});

router.get('/', auth(['admin','manager','developer']), async (req,res)=>{
  const list = await Project.find().populate('managers','name empId role').populate('developers','name empId');
  res.json(list);
});

// update project
router.put('/:id', auth(['admin','manager']), async (req,res)=>{
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(project);
});

// delete project
router.delete('/:id', auth(['admin']), async (req,res)=>{
  await Project.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Project deleted' });
});

module.exports = router;
