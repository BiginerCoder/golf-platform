const Charity = require('../models/Charity');
const User = require('../models/User');

// ── GET /api/charities — public listing ───────────────────────
const getCharities = async (req, res) => {
  const { search, category, featured, page = 1, limit = 12 } = req.query;
  const query = { isActive: true };

  if (search) query.name = { $regex: search, $options: 'i' };
  if (category) query.category = category;
  if (featured === 'true') query.isFeatured = true;

  try {
    const total = await Charity.countDocuments(query);
    const charities = await Charity.find(query)
      .sort({ isFeatured: -1, totalContributions: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-images');

    res.json({ charities, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch charities.' });
  }
};

// ── GET /api/charities/:slug — public detail ──────────────────
const getCharity = async (req, res) => {
  try {
    const charity = await Charity.findOne({ slug: req.params.slug, isActive: true });
    if (!charity) return res.status(404).json({ error: 'Charity not found.' });
    res.json({ charity });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch charity.' });
  }
};

// ── PUT /api/charities/select — subscriber selects charity ─────
const selectCharity = async (req, res) => {
  const { charityId, contributionPercentage } = req.body;

  if (contributionPercentage !== undefined) {
    if (contributionPercentage < 10 || contributionPercentage > 100) {
      return res.status(400).json({ error: 'Contribution must be between 10% and 100%.' });
    }
  }

  try {
    const charity = await Charity.findById(charityId);
    if (!charity || !charity.isActive) {
      return res.status(404).json({ error: 'Charity not found.' });
    }

    const update = { 'charity.selected': charityId };
    if (contributionPercentage !== undefined) {
      update['charity.contributionPercentage'] = contributionPercentage;
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).populate(
      'charity.selected',
      'name logo slug'
    );

    res.json({
      message: 'Charity selection updated.',
      charity: user.charity,
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not update charity selection.' });
  }
};

// ── ADMIN: POST /api/admin/charities ─────────────────────────
const createCharity = async (req, res) => {
  try {
    const charity = await Charity.create(req.body);
    res.status(201).json({ charity });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Charity name already exists.' });
    res.status(500).json({ error: 'Could not create charity.' });
  }
};

// ── ADMIN: PUT /api/admin/charities/:id ──────────────────────
const updateCharity = async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!charity) return res.status(404).json({ error: 'Charity not found.' });
    res.json({ charity });
  } catch (err) {
    res.status(500).json({ error: 'Could not update charity.' });
  }
};

// ── ADMIN: DELETE /api/admin/charities/:id ────────────────────
const deleteCharity = async (req, res) => {
  try {
    // Soft delete — mark inactive
    const charity = await Charity.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!charity) return res.status(404).json({ error: 'Charity not found.' });
    res.json({ message: 'Charity removed.' });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete charity.' });
  }
};

module.exports = { getCharities, getCharity, selectCharity, createCharity, updateCharity, deleteCharity };
