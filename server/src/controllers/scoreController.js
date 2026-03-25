const Score = require('../models/Score');

// ── GET /api/scores/me ────────────────────────────────────────
const getMyScores = async (req, res) => {
  try {
    const scoreDoc = await Score.findOne({ user: req.user._id });
    if (!scoreDoc) {
      return res.json({ entries: [], average: 0 });
    }
    res.json({
      entries: scoreDoc.entries, // already in reverse-chron order
      average: scoreDoc.getAverageScore(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch scores.' });
  }
};

// ── POST /api/scores ──────────────────────────────────────────
const addScore = async (req, res) => {
  const { value, date, course } = req.body;

  if (!value || value < 1 || value > 45) {
    return res.status(400).json({ error: 'Score must be between 1 and 45 (Stableford).' });
  }
  if (!date) {
    return res.status(400).json({ error: 'Score date is required.' });
  }

  try {
    let scoreDoc = await Score.findOne({ user: req.user._id });
    if (!scoreDoc) {
      scoreDoc = new Score({ user: req.user._id, entries: [] });
    }

    scoreDoc.addScore(value, date, course);
    await scoreDoc.save();

    res.json({
      message: 'Score added.',
      entries: scoreDoc.entries,
      average: scoreDoc.getAverageScore(),
    });
  } catch (err) {
    console.error('Add score error:', err);
    res.status(500).json({ error: 'Could not save score.' });
  }
};

// ── PUT /api/scores/:entryId ──────────────────────────────────
const editScore = async (req, res) => {
  const { value, date, course } = req.body;
  const { entryId } = req.params;

  try {
    const scoreDoc = await Score.findOne({ user: req.user._id });
    if (!scoreDoc) {
      return res.status(404).json({ error: 'No scores found.' });
    }

    const entry = scoreDoc.entries.id(entryId);
    if (!entry) {
      return res.status(404).json({ error: 'Score entry not found.' });
    }

    if (value !== undefined) {
      if (value < 1 || value > 45) {
        return res.status(400).json({ error: 'Score must be between 1 and 45.' });
      }
      entry.value = value;
    }
    if (date) entry.date = new Date(date);
    if (course !== undefined) entry.course = course;

    // Re-sort to keep reverse-chronological order
    scoreDoc.entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    await scoreDoc.save();
    res.json({ message: 'Score updated.', entries: scoreDoc.entries });
  } catch (err) {
    console.error('Edit score error:', err);
    res.status(500).json({ error: 'Could not update score.' });
  }
};

// ── DELETE /api/scores/:entryId ───────────────────────────────
const deleteScore = async (req, res) => {
  const { entryId } = req.params;
  try {
    const scoreDoc = await Score.findOne({ user: req.user._id });
    if (!scoreDoc) return res.status(404).json({ error: 'No scores found.' });

    scoreDoc.entries.pull({ _id: entryId });
    await scoreDoc.save();
    res.json({ message: 'Score deleted.', entries: scoreDoc.entries });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete score.' });
  }
};

// ── Admin: GET /api/admin/scores/:userId ──────────────────────
const getUserScores = async (req, res) => {
  try {
    const scoreDoc = await Score.findOne({ user: req.params.userId }).populate('user', 'name email');
    if (!scoreDoc) return res.json({ entries: [], average: 0 });
    res.json({ entries: scoreDoc.entries, average: scoreDoc.getAverageScore(), user: scoreDoc.user });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch scores.' });
  }
};

module.exports = { getMyScores, addScore, editScore, deleteScore, getUserScores };
