const mongoose = require('mongoose');

const winnerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  matchType: { type: String, enum: ['5-match', '4-match', '3-match'], required: true },
  prizeAmount: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'verified', 'paid', 'rejected'],
    default: 'pending',
  },
  proofImageUrl: String,
  adminNotes: String,
  verifiedAt: Date,
  paidAt: Date,
});

const drawSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'simulated', 'published'],
      default: 'pending',
    },

    // ── Draw configuration ────────────────────────────────────
    drawType: {
      type: String,
      enum: ['random', 'algorithmic'],
      default: 'random',
    },

    // ── Generated draw numbers (5 numbers) ───────────────────
    drawnNumbers: {
      type: [Number],
      validate: {
        validator: (arr) => arr.length === 5,
        message: 'Draw must have exactly 5 numbers',
      },
    },

    // ── Prize pool breakdown ──────────────────────────────────
    prizePool: {
      total: { type: Number, default: 0 },
      fiveMatch: { type: Number, default: 0 }, // 40% - jackpot
      fourMatch: { type: Number, default: 0 }, // 35%
      threeMatch: { type: Number, default: 0 }, // 25%
      isJackpotRolledOver: { type: Boolean, default: false },
      rolledOverAmount: { type: Number, default: 0 },
    },

    // ── Active subscribers at draw time ───────────────────────
    activeSubscriberCount: { type: Number, default: 0 },

    // ── Winners ───────────────────────────────────────────────
    winners: [winnerSchema],

    // ── Simulation data (pre-publish analysis) ────────────────
    simulationResult: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    publishedAt: Date,
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Unique constraint: one draw per month/year
drawSchema.index({ month: 1, year: 1 }, { unique: true });

const Draw = mongoose.model('Draw', drawSchema);
module.exports = Draw;
