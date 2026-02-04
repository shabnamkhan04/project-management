const express = require('express');
const router = express.Router();
const TransferRequest = require('../models/TransferRequest');
const auth = require('../middleware/auth');
const { sendToUser, sendToRole } = require('../socket');

// developer requests transfer
router.post('/', auth(['developer']), async (req,res)=>{
  const { fromProject, toProject, reason } = req.body;
  const tr = new TransferRequest({ developer: req.user._id, fromProject, toProject, reason });
  await tr.save();
  // notify managers role room
  sendToRole('managers', 'transferRequest', { developer: req.user._id, name: req.user.name, trId: tr._id });
  res.json(tr);
});

// manager approve/reject
router.post('/:id/decide', auth(['manager']), async (req,res)=>{
  const { status } = req.body; // approved | rejected | pending
  const tr = await TransferRequest.findById(req.params.id);
  if (!tr) return res.status(404).json({ msg: 'Not found' });
  tr.status = status;
  await tr.save();
  sendToUser(tr.developer, 'notification', { text: `Your transfer request was ${status}` });
  res.json(tr);
});

// list requests for manager
router.get('/', auth(['manager','admin']), async (req,res)=>{
  const list = await TransferRequest.find().populate('developer','name empId');
  res.json(list);
});

module.exports = router;
