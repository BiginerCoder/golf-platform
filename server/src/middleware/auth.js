const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies JWT, attaches user to req.user
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach fresh user from DB (validates subscription status on every request)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

/**
 * requireActive — ensures subscriber has an active subscription
 */
const requireActive = (req, res, next) => {
  if (req.user.subscription?.status !== 'active') {
    return res.status(403).json({
      error: 'Active subscription required to access this feature.',
      code: 'SUBSCRIPTION_REQUIRED',
    });
  }
  next();
};

/**
 * requireAdmin — admin-only routes
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
};

module.exports = { protect, requireActive, requireAdmin };
