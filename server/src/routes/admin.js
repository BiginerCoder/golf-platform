const express = require('express');
const { protect, requireAdmin } = require('../middleware/auth');
const {
  getDashboardStats, getUsers, getUserById, updateUser, deleteUser,
  getWinners, markPayout, getReports,
} = require('../controllers/adminController');
const { getUserScores } = require('../controllers/scoreController');
const { createCharity, updateCharity, deleteCharity } = require('../controllers/charityController');
const { adminSimulateDraw, adminPublishDraw, verifyWinner } = require('../controllers/drawController');

const router = express.Router();

router.use(protect, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboardStats);
router.get('/reports', getReports);

// Users
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/scores/:userId', getUserScores);

// Draws
router.post('/draws/simulate', adminSimulateDraw);
router.post('/draws/publish', adminPublishDraw);
router.put('/draws/:drawId/winners/:winnerId/verify', verifyWinner);
router.put('/draws/:drawId/winners/:winnerId/payout', markPayout);

// Charities
router.post('/charities', createCharity);
router.put('/charities/:id', updateCharity);
router.delete('/charities/:id', deleteCharity);

// Winners
router.get('/winners', getWinners);

module.exports = router;
