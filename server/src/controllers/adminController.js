const User = require('../models/User');
const Draw = require('../models/Draw');
const Charity = require('../models/Charity');
const Score = require('../models/Score');

// ── GET /api/admin/dashboard — overview stats ─────────────────
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeSubscribers,
      totalCharities,
      latestDraw,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ role: 'subscriber' }),
      User.countDocuments({ 'subscription.status': 'active' }),
      Charity.countDocuments({ isActive: true }),
      Draw.findOne({ status: 'published' }).sort({ year: -1, month: -1 }),
      User.find({ role: 'subscriber' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email subscription.status createdAt'),
    ]);

    // Monthly revenue estimate (simplified)
    const monthlyRevenue = activeSubscribers * 10; // placeholder — real value from Stripe

    res.json({
      stats: {
        totalUsers,
        activeSubscribers,
        totalCharities,
        monthlyRevenue,
        latestDrawMonth: latestDraw
          ? `${latestDraw.month}/${latestDraw.year}`
          : 'No draws yet',
        totalPrizePaid: latestDraw?.prizePool?.total || 0,
      },
      recentUsers,
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load dashboard stats.' });
  }
};

// ── GET /api/admin/users — paginated user list ─────────────────
const getUsers = async (req, res) => {
  const { page = 1, limit = 20, search, status } = req.query;
  const query = { role: 'subscriber' };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query['subscription.status'] = status;

  try {
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-password')
      .populate('charity.selected', 'name');

    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch users.' });
  }
};

// ── GET /api/admin/users/:id ──────────────────────────────────
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('charity.selected', 'name logo');
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const scores = await Score.findOne({ user: user._id });

    res.json({ user, scores: scores?.entries || [] });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch user.' });
  }
};

// ── PUT /api/admin/users/:id ──────────────────────────────────
const updateUser = async (req, res) => {
  const allowed = ['name', 'email', 'subscription', 'charity'];
  const update = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

  try {
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Could not update user.' });
  }
};

// ── DELETE /api/admin/users/:id ───────────────────────────────
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Score.findOneAndDelete({ user: req.params.id });
    res.json({ message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete user.' });
  }
};

// ── GET /api/admin/winners — full winners list ────────────────
const getWinners = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  try {
    const draws = await Draw.find({ status: 'published' })
      .populate('winners.user', 'name email')
      .sort({ year: -1, month: -1 });

    let allWinners = [];
    draws.forEach((draw) => {
      draw.winners.forEach((w) => {
        if (!status || w.paymentStatus === status) {
          allWinners.push({
            drawId: draw._id,
            drawMonth: draw.month,
            drawYear: draw.year,
            drawnNumbers: draw.drawnNumbers,
            winner: w,
          });
        }
      });
    });

    const total = allWinners.length;
    const paginated = allWinners.slice((page - 1) * limit, page * limit);

    res.json({ winners: paginated, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch winners.' });
  }
};

// ── PUT /api/admin/winners/:drawId/:winnerId/payout ───────────
const markPayout = async (req, res) => {
  const { drawId, winnerId } = req.params;
  try {
    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ error: 'Draw not found.' });

    const winner = draw.winners.id(winnerId);
    if (!winner) return res.status(404).json({ error: 'Winner not found.' });

    winner.paymentStatus = 'paid';
    winner.paidAt = new Date();
    await draw.save();

    res.json({ message: 'Payout marked.', winner });
  } catch (err) {
    res.status(500).json({ error: 'Could not mark payout.' });
  }
};

// ── GET /api/admin/reports ────────────────────────────────────
const getReports = async (req, res) => {
  try {
    const [
      subsByPlan,
      charityTotals,
      drawStats,
    ] = await Promise.all([
      User.aggregate([
        { $match: { 'subscription.status': 'active' } },
        { $group: { _id: '$subscription.plan', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: { 'charity.selected': { $ne: null } } },
        {
          $group: {
            _id: '$charity.selected',
            contributors: { $sum: 1 },
            avgContribution: { $avg: '$charity.contributionPercentage' },
          },
        },
        { $lookup: { from: 'charities', localField: '_id', foreignField: '_id', as: 'charity' } },
        { $unwind: '$charity' },
        { $project: { charityName: '$charity.name', contributors: 1, avgContribution: 1 } },
      ]),
      Draw.aggregate([
        { $match: { status: 'published' } },
        {
          $group: {
            _id: null,
            totalDraws: { $sum: 1 },
            totalPrizePool: { $sum: '$prizePool.total' },
            avgSubscribers: { $avg: '$activeSubscriberCount' },
          },
        },
      ]),
    ]);

    res.json({
      subscriptionsByPlan: subsByPlan,
      charityContributions: charityTotals,
      drawStatistics: drawStats[0] || {},
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not generate reports.' });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getWinners,
  markPayout,
  getReports,
};
