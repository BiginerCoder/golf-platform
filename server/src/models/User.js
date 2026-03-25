const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false, // Never returned in queries by default
    },
    role: {
      type: String,
      enum: ['subscriber', 'admin'],
      default: 'subscriber',
    },

    // ── Subscription ──────────────────────────────────────────
    subscription: {
      stripeCustomerId: String,
      stripeSubscriptionId: String,
      plan: { type: String, enum: ['monthly', 'yearly'], default: null },
      status: {
        type: String,
        enum: ['active', 'inactive', 'cancelled', 'past_due', 'trialing'],
        default: 'inactive',
      },
      currentPeriodStart: Date,
      currentPeriodEnd: Date,
    },

    // ── Charity ───────────────────────────────────────────────
    charity: {
      selected: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' },
      contributionPercentage: {
        type: Number,
        default: 10,
        min: 10,
        max: 100,
      },
    },

    // ── Profile ───────────────────────────────────────────────
    avatar: String,
    handicap: { type: Number, min: 0, max: 54 },
    country: String,

    // ── Draw participation ────────────────────────────────────
    drawsEntered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Draw' }],
    totalWinnings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual: is subscription active?
userSchema.virtual('isActive').get(function () {
  return this.subscription.status === 'active';
});

const User = mongoose.model('User', userSchema);
module.exports = User;
