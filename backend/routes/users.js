const express = require('express');
const router = express.Router();
const bcrypt = require("bcryptjs"); // ✅ Add this line
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendToUser } = require('../socket');

// ✅ CREATE USER (admin)
router.post('/', auth(['admin']), async (req, res) => {
  try {
    const { name, email, password, role, empId, team } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    // ✅ Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'developer',
      empId,
      team
    });

    await user.save();

    // Optional socket notification
    sendToUser(user._id, 'notification', { text: 'Your account was created' });

    res.json(user);
  } catch (err) {
    console.error("❌ Error creating user:", err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ GET all users (admin, manager)
router.get('/', auth(['admin','manager']), async (req, res) => {
  try {
    const users = await User.find().select('-password'); // exclude password
    res.json(users);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ UPDATE user (admin)
router.put('/:id', auth(['admin']), async (req, res) => {
  try {
    const { name, email, role, empId, team } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, empId, team },
      { new: true }
    );

    if (user)
      sendToUser(user._id, 'notification', { text: 'Your profile was updated by admin' });

    res.json(user);
  } catch (err) {
    console.error("❌ Error updating user:", err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ DELETE user (admin)
router.delete('/:id', auth(['admin']), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: 'User deleted' });
  } catch (err) {
    console.error("❌ Error deleting user:", err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
