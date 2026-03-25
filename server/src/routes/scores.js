const express = require('express');
const { protect, requireActive } = require('../middleware/auth');
const { getMyScores, addScore, editScore, deleteScore } = require('../controllers/scoreController');

const router = express.Router();

router.use(protect, requireActive);

router.get('/me', getMyScores);
router.post('/', addScore);
router.put('/:entryId', editScore);
router.delete('/:entryId', deleteScore);

module.exports = router;
