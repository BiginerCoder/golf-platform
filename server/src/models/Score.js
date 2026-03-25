const mongoose = require('mongoose');

const scoreEntrySchema = new mongoose.Schema({
  value: {
    type: Number,
    required: true,
    min: [1, 'Score must be at least 1'],
    max: [45, 'Score cannot exceed 45 (Stableford max)'],
  },
  date: {
    type: Date,
    required: true,
  },
  course: {
    type: String,
    trim: true,
    maxlength: 100,
  },
});

const scoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // One score document per user
    },
    entries: {
      type: [scoreEntrySchema],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'Maximum 5 scores allowed',
      },
    },
  },
  { timestamps: true }
);

/**
 * addScore — adds a new entry, ejecting the oldest if already at 5.
 * Maintains reverse-chronological order (newest first).
 */
scoreSchema.methods.addScore = function (value, date, course) {
  const newEntry = { value, date: new Date(date), course };
  // Sort by date desc, then prepend new entry
  this.entries.unshift(newEntry);
  // Keep only latest 5
  if (this.entries.length > 5) {
    this.entries = this.entries.slice(0, 5);
  }
};

/**
 * getAverageScore — returns average of all stored scores
 */
scoreSchema.methods.getAverageScore = function () {
  if (!this.entries.length) return 0;
  const sum = this.entries.reduce((acc, e) => acc + e.value, 0);
  return parseFloat((sum / this.entries.length).toFixed(2));
};

const Score = mongoose.model('Score', scoreSchema);
module.exports = Score;
