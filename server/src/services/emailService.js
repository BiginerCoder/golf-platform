const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const from = process.env.EMAIL_FROM || 'Golf Charity Platform <noreply@golfcharity.com>';

/**
 * sendMail — low-level wrapper
 */
const sendMail = async ({ to, subject, html }) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`📧 [Email] To: ${to} | Subject: ${subject}`);
    return;
  }
  return transporter.sendMail({ from, to, subject, html });
};

/**
 * notifyWinners — sends personalised emails to all draw winners
 */
const notifyWinners = async (draw) => {
  if (!draw.winners?.length) return;

  const winnerDocs = await draw.populate('winners.user', 'name email').execPopulate
    ? draw
    : await draw.populate('winners.user', 'name email');

  for (const winner of draw.winners) {
    if (!winner.user?.email) continue;

    const matchLabel = { '5-match': 'Jackpot', '4-match': '4 Numbers', '3-match': '3 Numbers' }[winner.matchType];
    const amount = winner.prizeAmount.toFixed(2);

    await sendMail({
      to: winner.user.email,
      subject: `🏆 You won the ${draw.month}/${draw.year} Golf Draw!`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;">
          <h2 style="color:#1a1a1a">Congratulations, ${winner.user.name}!</h2>
          <p>You matched <strong>${matchLabel}</strong> in the ${draw.month}/${draw.year} draw and won <strong>£${amount}</strong>!</p>
          <p>Drawn numbers: <strong>${draw.drawnNumbers.join(', ')}</strong></p>
          <p>Please log in to your dashboard to upload your proof and claim your prize.</p>
          <a href="${process.env.CLIENT_URL}/dashboard/winnings"
             style="display:inline-block;background:#16a34a;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
            Claim Your Prize
          </a>
          <p style="color:#666;font-size:13px;margin-top:24px">Golf Charity Platform · digitalheroes.co.in</p>
        </div>
      `,
    });
  }
};

/**
 * sendWelcomeEmail — sent after successful registration
 */
const sendWelcomeEmail = async (user) => {
  await sendMail({
    to: user.email,
    subject: 'Welcome to Golf Charity Platform! 🏌️',
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;">
        <h2>Welcome, ${user.name}!</h2>
        <p>Your account is set up. Subscribe to start entering monthly draws and supporting your chosen charity.</p>
        <a href="${process.env.CLIENT_URL}/subscribe"
           style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
          Get Started
        </a>
      </div>
    `,
  });
};

/**
 * sendDrawResultsEmail — broadcast to all active subscribers after a draw
 */
const sendDrawResultsEmail = async (draw, subscribers) => {
  for (const sub of subscribers) {
    await sendMail({
      to: sub.email,
      subject: `Draw results — ${draw.month}/${draw.year}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;">
          <h2>This month's draw results</h2>
          <p>Winning numbers: <strong>${draw.drawnNumbers.join(', ')}</strong></p>
          <p>${draw.winners.length} winner(s) this month.</p>
          <a href="${process.env.CLIENT_URL}/draws"
             style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
            View Full Results
          </a>
        </div>
      `,
    });
  }
};

module.exports = { sendMail, notifyWinners, sendWelcomeEmail, sendDrawResultsEmail };
