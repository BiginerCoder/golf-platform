/**
 * drawEngine.js — Core draw logic for Golf Charity Platform
 *
 * Supports two modes:
 *   - 'random'       : standard lottery-style random draw
 *   - 'algorithmic'  : weighted by user score frequency
 *
 * Number range: 1-45 (Stableford score range)
 * Draw size: 5 numbers
 */

const Score = require('../models/Score');
const User = require('../models/User');

const DRAW_SIZE = 5;
const MIN_NUM = 1;
const MAX_NUM = 45;

/**
 * generateRandomDraw — picks 5 unique numbers from 1-45
 */
const generateRandomDraw = () => {
  const numbers = new Set();
  while (numbers.size < DRAW_SIZE) {
    numbers.add(Math.floor(Math.random() * (MAX_NUM - MIN_NUM + 1)) + MIN_NUM);
  }
  return Array.from(numbers).sort((a, b) => a - b);
};

/**
 * generateAlgorithmicDraw — weighted by frequency of user scores across the platform
 * Numbers appearing more often in user scores get slightly higher draw probability.
 */
const generateAlgorithmicDraw = async () => {
  // Gather all score entries from active subscribers
  const activeUsers = await User.find({ 'subscription.status': 'active' }).select('_id');
  const userIds = activeUsers.map((u) => u._id);

  const scoreDocs = await Score.find({ user: { $in: userIds } });

  // Build frequency map
  const freq = new Array(MAX_NUM + 1).fill(0);
  scoreDocs.forEach((doc) => {
    doc.entries.forEach((entry) => {
      if (entry.value >= MIN_NUM && entry.value <= MAX_NUM) {
        freq[entry.value]++;
      }
    });
  });

  // Build weighted pool (each number repeated proportional to frequency + 1 baseline)
  const pool = [];
  for (let n = MIN_NUM; n <= MAX_NUM; n++) {
    const weight = Math.max(1, freq[n]);
    for (let w = 0; w < weight; w++) pool.push(n);
  }

  // Pick 5 unique numbers from weighted pool
  const picked = new Set();
  const poolCopy = [...pool];

  while (picked.size < DRAW_SIZE && poolCopy.length > 0) {
    const idx = Math.floor(Math.random() * poolCopy.length);
    picked.add(poolCopy[idx]);
    // Remove all instances of this number to ensure uniqueness
    for (let i = poolCopy.length - 1; i >= 0; i--) {
      if (poolCopy[i] === poolCopy[idx]) poolCopy.splice(i, 1);
    }
  }

  // Fallback to random if pool was too small
  while (picked.size < DRAW_SIZE) {
    picked.add(Math.floor(Math.random() * (MAX_NUM - MIN_NUM + 1)) + MIN_NUM);
  }

  return Array.from(picked).sort((a, b) => a - b);
};

/**
 * matchUserScore — checks how many of a user's scores match drawn numbers
 * Returns: 'none' | '3-match' | '4-match' | '5-match'
 */
const matchUserScore = (userScoreValues, drawnNumbers) => {
  const drawnSet = new Set(drawnNumbers);
  const matches = userScoreValues.filter((v) => drawnSet.has(v)).length;

  if (matches >= 5) return '5-match';
  if (matches === 4) return '4-match';
  if (matches === 3) return '3-match';
  return 'none';
};

/**
 * calculatePrizePool — computes per-tier prize amounts from total pool
 * @param {number} totalPool
 * @param {number} rolledOverJackpot — from previous unclaimed 5-match
 */
const calculatePrizePool = (totalPool, rolledOverJackpot = 0) => {
  const jackpotBase = totalPool * 0.4;
  return {
    total: totalPool,
    fiveMatch: jackpotBase + rolledOverJackpot,
    fourMatch: totalPool * 0.35,
    threeMatch: totalPool * 0.25,
  };
};

/**
 * runDraw — full draw execution against active subscribers
 * Returns winners grouped by match type
 */
const runDraw = async (drawNumbers) => {
  const activeUsers = await User.find({ 'subscription.status': 'active' }).select('_id');
  const userIds = activeUsers.map((u) => u._id);
  const scoreDocs = await Score.find({ user: { $in: userIds } });

  const results = {
    '5-match': [],
    '4-match': [],
    '3-match': [],
  };

  for (const scoreDoc of scoreDocs) {
    const values = scoreDoc.entries.map((e) => e.value);
    const match = matchUserScore(values, drawNumbers);
    if (match !== 'none') {
      results[match].push(scoreDoc.user);
    }
  }

  return results;
};

/**
 * simulateDraw — runs an analysis without persisting
 * Returns statistics about what the outcome would look like
 */
const simulateDraw = async (drawType = 'random') => {
  const numbers =
    drawType === 'algorithmic' ? await generateAlgorithmicDraw() : generateRandomDraw();

  const winners = await runDraw(numbers);

  return {
    drawnNumbers: numbers,
    expectedWinners: {
      fiveMatch: winners['5-match'].length,
      fourMatch: winners['4-match'].length,
      threeMatch: winners['3-match'].length,
    },
  };
};

module.exports = {
  generateRandomDraw,
  generateAlgorithmicDraw,
  calculatePrizePool,
  runDraw,
  simulateDraw,
  matchUserScore,
};
