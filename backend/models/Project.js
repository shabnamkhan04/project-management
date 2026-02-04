const mongoose = require('mongoose');
const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  managers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  developers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['active','paused','completed'], default: 'active' }
}, { timestamps: true });
module.exports = mongoose.model('Project', ProjectSchema);
