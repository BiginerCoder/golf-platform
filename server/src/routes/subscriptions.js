const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createCheckoutSession,
  cancelSubscription,
  reactivateSubscription,
  getBillingPortal,
  getSubscriptionStatus,
} = require('../controllers/subscriptionController');

const router = express.Router();

router.use(protect);

router.get('/status', getSubscriptionStatus);
router.post('/create-checkout', createCheckoutSession);
router.post('/cancel', cancelSubscription);
router.post('/reactivate', reactivateSubscription);
router.get('/portal', getBillingPortal);

module.exports = router;
