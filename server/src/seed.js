/**
 * seed.js — Populate the database with initial data
 * Run: node src/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Charity = require('./models/Charity');
const Score = require('./models/Score');

const CHARITIES = [
  {
    name: 'Cancer Research UK',
    shortDescription: 'Funding world-class cancer research to save lives.',
    description: 'Cancer Research UK is the world\'s largest independent cancer research charity. We fund scientists, doctors and nurses who are working to beat cancer. We do this by raising money through our dedicated supporters, through direct donations, and through our network of charity shops.',
    category: 'health',
    isFeatured: true,
    website: 'https://www.cancerresearchuk.org',
    upcomingEvents: [
      { title: 'Charity Golf Day 2026', date: new Date('2026-06-14'), description: 'Annual golf fundraiser at Wentworth', location: 'Wentworth Golf Club, Surrey' },
    ],
  },
  {
    name: 'British Heart Foundation',
    shortDescription: 'Fighting cardiovascular disease to save and improve lives.',
    description: 'The British Heart Foundation is the UK\'s largest independent funder of cardiovascular research. We\'ve been at the forefront of the fight against heart and circulatory diseases for over 60 years. Every pound donated funds vital research, life-saving equipment, and support for those living with heart conditions.',
    category: 'health',
    isFeatured: true,
    website: 'https://www.bhf.org.uk',
  },
  {
    name: 'Macmillan Cancer Support',
    shortDescription: 'Supporting people living with cancer in the UK.',
    description: 'Macmillan Cancer Support improves the lives of people affected by cancer. We provide practical, medical, emotional and financial support and push for better cancer care. Our specialist healthcare teams work in hospitals, hospices and in communities across the UK.',
    category: 'health',
    website: 'https://www.macmillan.org.uk',
  },
  {
    name: 'WWF-UK',
    shortDescription: 'Working to protect the world\'s wildlife and wild places.',
    description: 'WWF is one of the world\'s leading conservation organisations. We work in almost 100 countries to protect nature and reduce the most pressing threats to the diversity of life on Earth. Our mission is to create a world where people and nature thrive together.',
    category: 'environment',
    isFeatured: false,
    website: 'https://www.wwf.org.uk',
  },
  {
    name: 'Oxfam GB',
    shortDescription: 'Working with people in poverty to create lasting change.',
    description: 'Oxfam is a global movement of people working together to end the injustice of poverty. We save and rebuild lives in disasters, help people build better lives for themselves, and campaign to change the systems that keep people trapped in poverty.',
    category: 'community',
    website: 'https://www.oxfam.org.uk',
  },
  {
    name: 'Sport Relief',
    shortDescription: 'Harnessing the power of sport to change lives.',
    description: 'Sport Relief raises money to help people living incredibly tough lives, both here in the UK and across the world. Sport Relief links sport and entertainment to raise money for charity through major fundraising events, celebrity challenges, and community initiatives.',
    category: 'sport',
    website: 'https://www.sportrelief.com',
    upcomingEvents: [
      { title: 'Golf Charity Classic', date: new Date('2026-08-20'), description: 'Celebrity golf day in aid of Sport Relief', location: 'The Belfry, Warwickshire' },
    ],
  },
  {
    name: 'Children in Need',
    shortDescription: 'Supporting disadvantaged children across the UK.',
    description: 'BBC Children in Need supports disadvantaged children and young people across the UK. We fund projects that address issues such as poverty and deprivation, disability, abuse, neglect, homelessness and a whole range of other complex issues that can impact young lives.',
    category: 'education',
    website: 'https://www.bbcchildreninneed.co.uk',
  },
  {
    name: 'The National Trust',
    shortDescription: 'Preserving places of natural beauty and historic interest.',
    description: 'The National Trust is a charity that works to preserve and protect historic places and spaces – for ever, for everyone. Founded in 1895, we care for more than 500 historic houses, castles, ancient monuments, around 250,000 hectares of land and 775 miles of coastline.',
    category: 'environment',
    website: 'https://www.nationaltrust.org.uk',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (development only)
    if (process.env.NODE_ENV !== 'production') {
      await User.deleteMany({});
      await Charity.deleteMany({});
      await Score.deleteMany({});
      console.log('🗑️  Cleared existing data');
    }

    // Create charities
    const charities = await Charity.insertMany(CHARITIES);
    console.log(`✅ Created ${charities.length} charities`);

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@golfcharity.com',
      password: process.env.ADMIN_PASSWORD || 'AdminPass123!',
      role: 'admin',
    });
    console.log(`✅ Admin created: ${admin.email}`);

    // Create test subscriber
    const subscriber = await User.create({
      name: 'Test Golfer',
      email: 'golfer@test.com',
      password: 'TestPass123!',
      role: 'subscriber',
      subscription: {
        status: 'active',
        plan: 'monthly',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      charity: {
        selected: charities[0]._id,
        contributionPercentage: 15,
      },
    });

    // Seed scores for test subscriber
    await Score.create({
      user: subscriber._id,
      entries: [
        { value: 32, date: new Date('2026-03-20'), course: 'St Andrews Old Course' },
        { value: 28, date: new Date('2026-03-13'), course: 'Royal Birkdale' },
        { value: 35, date: new Date('2026-03-06'), course: 'Wentworth West' },
        { value: 30, date: new Date('2026-02-27'), course: 'Sunningdale Old' },
        { value: 26, date: new Date('2026-02-20'), course: 'Muirfield' },
      ],
    });
    console.log(`✅ Test subscriber created: golfer@test.com (password: TestPass123!)`);

    console.log('\n🏌️  Database seeded successfully!');
    console.log('\n📋 Test credentials:');
    console.log(`   Admin:      ${process.env.ADMIN_EMAIL || 'admin@golfcharity.com'} / ${process.env.ADMIN_PASSWORD || 'AdminPass123!'}`);
    console.log(`   Subscriber: golfer@test.com / TestPass123!\n`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
