const express = require('express');
const { protect, requireActive } = require('../middleware/auth');
const { getCharities, getCharity, selectCharity } = require('../controllers/charityController');

const router = express.Router();

router.get('/', getCharities);
router.get('/:slug', getCharity);
router.put('/select', protect, requireActive, selectCharity);

module.exports = router;
