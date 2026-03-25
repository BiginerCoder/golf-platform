const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

/**
 * handleWebhook — processes Stripe events to keep subscription state in sync
 * Raw body required (registered before json middleware in index.js)
 */
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  try {
    switch (event.type) {
      // ── Subscription created / renewed ────────────────────
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        await syncSubscription(sub);
        break;
      }

      // ── Subscription deleted / expired ────────────────────
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await User.findOneAndUpdate(
          { 'subscription.stripeCustomerId': sub.customer },
          {
            'subscription.status': 'inactive',
            'subscription.stripeSubscriptionId': null,
          }
        );
        break;
      }

      // ── Payment succeeded ─────────────────────────────────
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        if (invoice.subscription) {
          const sub = await stripe.subscriptions.retrieve(invoice.subscription);
          await syncSubscription(sub);
        }
        break;
      }

      // ── Payment failed ────────────────────────────────────
      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        await User.findOneAndUpdate(
          { 'subscription.stripeCustomerId': invoice.customer },
          { 'subscription.status': 'past_due' }
        );
        break;
      }

      // ── Checkout completed ────────────────────────────────
      case 'checkout.session.completed': {
        const session = event.data.object;
        if (session.mode === 'subscription' && session.metadata?.userId) {
          const sub = await stripe.subscriptions.retrieve(session.subscription);
          const plan = session.metadata.plan || 'monthly';
          await User.findByIdAndUpdate(session.metadata.userId, {
            'subscription.stripeSubscriptionId': sub.id,
            'subscription.stripeCustomerId': session.customer,
            'subscription.plan': plan,
            'subscription.status': sub.status === 'active' ? 'active' : sub.status,
            'subscription.currentPeriodStart': new Date(sub.current_period_start * 1000),
            'subscription.currentPeriodEnd': new Date(sub.current_period_end * 1000),
          });
        }
        break;
      }

      default:
        // Unhandled event — log and ignore
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook processing error:', err);
    res.status(500).json({ error: 'Webhook handler error.' });
  }
};

/**
 * syncSubscription — maps a Stripe subscription object to our User model
 */
const syncSubscription = async (sub) => {
  const customer = await stripe.customers.retrieve(sub.customer);
  const userId = customer.metadata?.userId;
  if (!userId) return;

  const plan = sub.items?.data[0]?.price?.recurring?.interval === 'year' ? 'yearly' : 'monthly';

  await User.findByIdAndUpdate(userId, {
    'subscription.stripeSubscriptionId': sub.id,
    'subscription.stripeCustomerId': sub.customer,
    'subscription.status': sub.status,
    'subscription.plan': plan,
    'subscription.currentPeriodStart': new Date(sub.current_period_start * 1000),
    'subscription.currentPeriodEnd': new Date(sub.current_period_end * 1000),
  });
};

module.exports = { handleWebhook };
