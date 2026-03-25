const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  description: String,
  location: String,
});

const charitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Charity name is required'],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    shortDescription: {
      type: String,
      maxlength: 200,
    },
    logo: String,
    images: [String],
    website: String,
    category: {
      type: String,
      enum: ['health', 'education', 'environment', 'sport', 'community', 'other'],
      default: 'other',
    },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    upcomingEvents: [eventSchema],

    // Totals — updated via aggregation jobs
    totalContributions: { type: Number, default: 0 },
    totalContributors: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-generate slug
charitySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
  next();
});

const Charity = mongoose.model('Charity', charitySchema);
module.exports = Charity;
