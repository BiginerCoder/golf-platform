const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

// ── POST /api/subscriptions/create-checkout ───────────────────
const createCheckoutSession = async (req, res) => {
  const { plan } = req.body; // 'monthly' | 'yearly'

  const priceId =
    plan === 'yearly'
      ? process.env.STRIPE_YEARLY_PRICE_ID
      : process.env.STRIPE_MONTHLY_PRICE_ID;

  if (!priceId) {
    return res.status(400).json({ error: 'Invalid plan selected.' });
  }

  try {
    let customerId = req.user.subscription?.stripeCustomerId;

    // Create Stripe customer if not exists
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        name: req.user.name,
        metadata: { userId: req.user._id.toString() },
      });
      customerId = customer.id;
      await User.findByIdAndUpdate(req.user._id, {
        'subscription.stripeCustomerId': customerId,
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL}/dashboard?subscribed=true`,
      cancel_url: `${process.env.CLIENT_URL}/subscribe?cancelled=true`,
      metadata: { userId: req.user._id.toString(), plan },
    });

    res.json({ sessionUrl: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Could not create checkout session.' });
  }
};

// ── POST /api/subscriptions/cancel ────────────────────────────
const cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const subId = user.subscription?.stripeSubscriptionId;

    if (!subId) {
      return res.status(400).json({ error: 'No active subscription found.' });
    }

    // Cancel at period end (not immediately)
    await stripe.subscriptions.update(subId, { cancel_at_period_end: true });

    await User.findByIdAndUpdate(req.user._id, {
      'subscription.status': 'cancelled',
    });

    res.json({ message: 'Subscription will cancel at end of billing period.' });
  } catch (err) {
    console.error('Cancel subscription error:', err);
    res.status(500).json({ error: 'Could not cancel subscription.' });
  }
};

// ── POST /api/subscriptions/reactivate ────────────────────────
const reactivateSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const subId = user.subscription?.stripeSubscriptionId;

    if (!subId) return res.status(400).json({ error: 'No subscription found.' });

    await stripe.subscriptions.update(subId, { cancel_at_period_end: false });

    await User.findByIdAndUpdate(req.user._id, {
      'subscription.status': 'active',
    });

    res.json({ message: 'Subscription reactivated.' });
  } catch (err) {
    res.status(500).json({ error: 'Could not reactivate subscription.' });
  }
};

// ── GET /api/subscriptions/portal ────────────────────────────
const getBillingPortal = async (req, res) => {
  try {
    const customerId = req.user.subscription?.stripeCustomerId;
    if (!customerId) return res.status(400).json({ error: 'No billing account found.' });

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.CLIENT_URL}/dashboard`,
    });

    res.json({ portalUrl: session.url });
  } catch (err) {
    res.status(500).json({ error: 'Could not open billing portal.' });
  }
};

// ── GET /api/subscriptions/status ────────────────────────────
const getSubscriptionStatus = async (req, res) => {
  const sub = req.user.subscription;
  res.json({
    status: sub?.status || 'inactive',
    plan: sub?.plan || null,
    currentPeriodEnd: sub?.currentPeriodEnd || null,
    stripeCustomerId: sub?.stripeCustomerId || null,
  });
};

module.exports = {
  createCheckoutSession,
  cancelSubscription,
  reactivateSubscription,
  getBillingPortal,
  getSubscriptionStatus,
};
