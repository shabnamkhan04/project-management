const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const { sendToUser } = require('../socket');

// manager posts a review about developer
router.post('/', auth(['manager']), async (req,res)=>{
  const { developer, project, rating, text } = req.body;
  const review = new Review({ manager: req.user._id, developer, project, rating, text });
  await review.save();
  sendToUser(developer, 'notification', { text: `You received a review from ${req.user.name}` });
  res.json(review);
});

// get reviews for a developer
router.get('/developer/:id', auth(['manager','developer','admin']), async (req,res)=>{
  const reviews = await Review.find({ developer: req.params.id }).populate('manager','name');
  res.json(reviews);
});

module.exports = router;
