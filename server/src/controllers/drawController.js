const Draw = require('../models/Draw');
const User = require('../models/User');
const Score = require('../models/Score');
const {
  generateRandomDraw,
  generateAlgorithmicDraw,
  calculatePrizePool,
  runDraw,
  simulateDraw,
} = require('../services/drawEngine');
const emailService = require('../services/emailService');

// ── GET /api/draws — public: latest published draw ────────────
const getLatestDraw = async (req, res) => {
  try {
    const draw = await Draw.findOne({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .populate('winners.user', 'name email');
    res.json({ draw });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch draw.' });
  }
};

// ── GET /api/draws/history — paginated published draws ─────────
const getDrawHistory = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  try {
    const total = await Draw.countDocuments({ status: 'published' });
    const draws = await Draw.find({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-simulationResult -winners.proofImageUrl');
    res.json({ draws, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch draw history.' });
  }
};

// ── GET /api/draws/my-participation ───────────────────────────
const getMyParticipation = async (req, res) => {
  try {
    const draws = await Draw.find({
      status: 'published',
      'winners.user': req.user._id,
    }).select('month year drawnNumbers prizePool winners');
    res.json({ draws });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch participation.' });
  }
};

// ── ADMIN: POST /api/admin/draws/simulate ─────────────────────
const adminSimulateDraw = async (req, res) => {
  const { drawType = 'random', month, year } = req.body;
  try {
    const result = await simulateDraw(drawType);

    // Optionally persist simulation to an existing draw record
    if (month && year) {
      await Draw.findOneAndUpdate(
        { month, year },
        { simulationResult: result, status: 'simulated', drawType },
        { upsert: true, new: true }
      );
    }

    res.json({ simulation: result });
  } catch (err) {
    console.error('Simulate draw error:', err);
    res.status(500).json({ error: 'Simulation failed.' });
  }
};

// ── ADMIN: POST /api/admin/draws/publish ─────────────────────
const adminPublishDraw = async (req, res) => {
  const { month, year, drawType = 'random', prizePoolTotal, rolledOverAmount = 0 } = req.body;

  try {
    // Check if already published
    const existing = await Draw.findOne({ month, year, status: 'published' });
    if (existing) {
      return res.status(400).json({ error: 'Draw already published for this month.' });
    }

    // Generate draw numbers
    const drawnNumbers =
      drawType === 'algorithmic' ? await generateAlgorithmicDraw() : generateRandomDraw();

    // Calculate prize pools
    const prizePool = calculatePrizePool(prizePoolTotal, rolledOverAmount);

    // Run draw against all active subscribers
    const winnersByType = await runDraw(drawnNumbers);

    const activeCount = await User.countDocuments({ 'subscription.status': 'active' });

    // Build winner records with split prizes
    const winnerDocs = [];

    const buildWinnerDocs = (users, matchType, pool) => {
      if (!users.length) return;
      const splitAmount = parseFloat((pool / users.length).toFixed(2));
      users.forEach((userId) => {
        winnerDocs.push({ user: userId, matchType, prizeAmount: splitAmount });
      });
    };

    buildWinnerDocs(winnersByType['5-match'], '5-match', prizePool.fiveMatch);
    buildWinnerDocs(winnersByType['4-match'], '4-match', prizePool.fourMatch);
    buildWinnerDocs(winnersByType['3-match'], '3-match', prizePool.threeMatch);

    // Handle jackpot rollover
    const isJackpotRolledOver = winnersByType['5-match'].length === 0;

    const draw = await Draw.findOneAndUpdate(
      { month, year },
      {
        month,
        year,
        status: 'published',
        drawType,
        drawnNumbers,
        prizePool: {
          ...prizePool,
          isJackpotRolledOver,
          rolledOverAmount: rolledOverAmount,
        },
        activeSubscriberCount: activeCount,
        winners: winnerDocs,
        publishedAt: new Date(),
        publishedBy: req.user._id,
      },
      { upsert: true, new: true }
    );

    // Update winner total winnings
    for (const w of winnerDocs) {
      await User.findByIdAndUpdate(w.user, { $inc: { totalWinnings: w.prizeAmount } });
    }

    // Send winner emails (fire-and-forget)
    emailService.notifyWinners(draw).catch(console.error);

    res.json({ draw, winnersCount: winnerDocs.length });
  } catch (err) {
    console.error('Publish draw error:', err);
    res.status(500).json({ error: 'Could not publish draw.' });
  }
};

// ── ADMIN: PUT /api/admin/draws/verify-winner/:winnerId ────────
const verifyWinner = async (req, res) => {
  const { drawId, winnerId } = req.params;
  const { action, adminNotes } = req.body; // action: 'approve' | 'reject'

  try {
    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ error: 'Draw not found.' });

    const winner = draw.winners.id(winnerId);
    if (!winner) return res.status(404).json({ error: 'Winner record not found.' });

    if (action === 'approve') {
      winner.paymentStatus = 'verified';
      winner.verifiedAt = new Date();
    } else if (action === 'reject') {
      winner.paymentStatus = 'rejected';
      // Reverse the winnings on rejection
      await User.findByIdAndUpdate(winner.user, {
        $inc: { totalWinnings: -winner.prizeAmount },
      });
    }

    if (adminNotes) winner.adminNotes = adminNotes;
    await draw.save();

    res.json({ message: `Winner ${action}d.`, winner });
  } catch (err) {
    res.status(500).json({ error: 'Could not update winner status.' });
  }
};

// ── POST /api/draws/upload-proof ──────────────────────────────
const uploadWinnerProof = async (req, res) => {
  const { drawId, winnerId } = req.body;
  if (!req.file) {
    return res.status(400).json({ error: 'Proof image is required.' });
  }
  try {
    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ error: 'Draw not found.' });

    const winner = draw.winners.id(winnerId);
    if (!winner || winner.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorised.' });
    }

    winner.proofImageUrl = `/uploads/${req.file.filename}`;
    winner.paymentStatus = 'pending';
    await draw.save();

    res.json({ message: 'Proof uploaded. Awaiting admin review.', winner });
  } catch (err) {
    res.status(500).json({ error: 'Could not upload proof.' });
  }
};

module.exports = {
  getLatestDraw,
  getDrawHistory,
  getMyParticipation,
  adminSimulateDraw,
  adminPublishDraw,
  verifyWinner,
  uploadWinnerProof,
};
