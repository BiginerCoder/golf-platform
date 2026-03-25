const express = require('express');
const { handleWebhook } = require('../controllers/webhookController');

const router = express.Router();

// Raw body is applied in index.js before this route
router.post('/stripe', handleWebhook);

module.exports = router;
