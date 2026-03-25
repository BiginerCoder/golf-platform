const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('charity.selected', 'name logo slug');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch profile.' });
  }
});

// PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  const { name, handicap, country } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, handicap, country },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Could not update profile.' });
  }
});

module.exports = router;
