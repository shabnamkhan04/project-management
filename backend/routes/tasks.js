const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const { sendToUser } = require('../socket');

// create task (manager)
router.post('/', auth(['manager']), async (req,res)=>{
  const { title, description, project, assignedTo } = req.body;
  const task = new Task({ title, description, project, assignedTo, assignedBy: req.user._id });
  await task.save();
  if (assignedTo) {
    await Notification.create({ user: assignedTo, text: `New task assigned: ${title}` });
    sendToUser(assignedTo, 'notification', { text: `New task assigned: ${title}`, taskId: task._id });
    sendToUser(assignedTo, 'taskAssigned', task);
  }
  res.json(task);
});

// get tasks for user
router.get('/', auth(['admin','manager','developer']), async (req,res)=>{
  const q = req.user.role === 'developer' ? { assignedTo: req.user._id } : {};
  const tasks = await Task.find(q).populate('assignedTo','name empId').populate('assignedBy','name');
  res.json(tasks);
});

// add comment to task
router.post('/:id/comment', auth(['developer','manager','admin']), async (req,res)=>{
  const task = await Task.findById(req.params.id);
  task.comments.push({ author: req.user._id, text: req.body.text, createdAt: new Date() });
  await task.save();
  if (task.assignedTo) {
    sendToUser(task.assignedTo, 'taskUpdated', task);
    sendToUser(task.assignedTo, 'notification', { text: `Task updated: ${task.title}`, taskId: task._id });
  }
  res.json(task);
});

module.exports = router;
