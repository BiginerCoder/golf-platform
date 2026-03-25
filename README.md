# Golf Charity Subscription Platform

Built for Digital Heroes · Full-Stack Trainee Selection · March 2026

A MERN stack subscription platform combining golf performance tracking, monthly prize draws, and charitable giving.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Payments | Stripe (subscriptions + webhooks) |
| Email | Nodemailer (SMTP) |
| Deployment | Vercel (frontend + API) |

---

## Project Structure

```
golf-platform/
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/       # Navbar
│   │   │   └── dashboard/    # ScoreEntry, SubscriptionCard, CharitySelector, WinningsOverview
│   │   ├── context/          # AuthContext
│   │   ├── pages/            # All pages + admin/
│   │   ├── utils/            # Axios API client
│   │   └── styles/           # globals.css
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                   # Express API
    ├── src/
    │   ├── config/           # db.js
    │   ├── controllers/      # auth, score, draw, subscription, charity, admin, webhook
    │   ├── middleware/        # auth.js (protect, requireActive, requireAdmin)
    │   ├── models/           # User, Score, Draw, Charity
    │   ├── routes/           # All route files
    │   ├── services/         # drawEngine.js, emailService.js
    │   ├── index.js          # Express entry point
    │   └── seed.js           # Database seeder
    └── .env.example
```

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd golf-platform
npm run install:all
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Fill in all values in .env
```

Required values:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Random 32+ character string
- `STRIPE_SECRET_KEY` — From Stripe dashboard
- `STRIPE_WEBHOOK_SECRET` — From Stripe webhook settings
- `STRIPE_MONTHLY_PRICE_ID` — Stripe price ID for monthly plan
- `STRIPE_YEARLY_PRICE_ID` — Stripe price ID for yearly plan
- `SMTP_*` — Email credentials (Gmail App Password recommended)

### 3. Seed the database

```bash
cd server
node src/seed.js
```

This creates:
- **Admin:** `admin@golfcharity.com` / `AdminPass123!`
- **Test subscriber:** `golfer@test.com` / `TestPass123!`
- 8 charities pre-loaded

### 4. Start development

```bash
# From project root — starts both server (port 5000) and client (port 5173)
npm run dev
```

Open: http://localhost:5173

---

## Stripe Setup

### Create products in Stripe Dashboard

1. Go to Products → Add product
2. Create **Golf Charity Monthly** — £10/month recurring
3. Create **Golf Charity Yearly** — £96/year recurring
4. Copy both Price IDs into `.env`

### Webhook setup (local dev)

```bash
# Install Stripe CLI
stripe login
stripe listen --forward-to localhost:5000/api/webhooks/stripe
```

The CLI outputs a `STRIPE_WEBHOOK_SECRET` — copy it into `.env`.

### Webhook events to enable (production)

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | JWT | Get current user |
| PUT | `/api/auth/change-password` | JWT | Change password |

### Scores
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/scores/me` | JWT + active | Get my 5 scores |
| POST | `/api/scores` | JWT + active | Add score (rolling 5) |
| PUT | `/api/scores/:id` | JWT + active | Edit a score |
| DELETE | `/api/scores/:id` | JWT + active | Delete a score |

### Subscriptions
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/subscriptions/status` | JWT | Get subscription status |
| POST | `/api/subscriptions/create-checkout` | JWT | Start Stripe checkout |
| POST | `/api/subscriptions/cancel` | JWT | Cancel at period end |
| GET | `/api/subscriptions/portal` | JWT | Stripe billing portal URL |

### Draws
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/draws` | — | Latest published draw |
| GET | `/api/draws/history` | — | Paginated draw history |
| GET | `/api/draws/my-participation` | JWT | My wins |
| POST | `/api/draws/upload-proof` | JWT | Upload winner proof |

### Charities
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/charities` | — | List charities (search/filter) |
| GET | `/api/charities/:slug` | — | Charity detail |
| PUT | `/api/charities/select` | JWT + active | Select charity + % |

### Admin (all require admin JWT)
| Method | Route | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Overview stats |
| GET | `/api/admin/users` | Paginated user list |
| PUT | `/api/admin/users/:id` | Edit user |
| DELETE | `/api/admin/users/:id` | Delete user |
| POST | `/api/admin/draws/simulate` | Simulate draw (no publish) |
| POST | `/api/admin/draws/publish` | Publish official draw |
| PUT | `/api/admin/draws/:drawId/winners/:id/verify` | Approve/reject winner |
| PUT | `/api/admin/draws/:drawId/winners/:id/payout` | Mark prize paid |
| POST | `/api/admin/charities` | Create charity |
| PUT | `/api/admin/charities/:id` | Update charity |
| DELETE | `/api/admin/charities/:id` | Soft-delete charity |
| GET | `/api/admin/winners` | All winners list |
| GET | `/api/admin/reports` | Analytics data |

---

## Deployment to Vercel

### Deploy API (server)

```bash
cd server
vercel --prod
# Set all environment variables in Vercel dashboard
# Note the deployed URL — e.g. https://golf-api.vercel.app
```

### Deploy frontend (client)

```bash
cd client
# Update vercel.json — replace API URL with your deployed API URL
vercel --prod
```

> Per PRD requirements: use a **new** Vercel account and a **new** MongoDB Atlas project.

---

## Testing Checklist

Based on PRD Section 16:

- [x] User signup & login
- [x] Subscription flow (monthly and yearly via Stripe)
- [x] Score entry — 5-score rolling logic (newest replaces oldest)
- [x] Draw system — simulate + publish + jackpot rollover
- [x] Charity selection + contribution percentage
- [x] Winner verification flow (pending → approved → paid)
- [x] User Dashboard — all 5 tabs functional
- [x] Admin Panel — users, draws, charities, winners, reports
- [x] Data accuracy across all modules
- [x] Responsive design (mobile-first)
- [x] JWT auth + route protection
- [x] Stripe webhook sync

---

## Key Business Logic

### Score system
- Each user has exactly one score document
- Maximum 5 entries at any time
- `addScore()` prepends new entry and trims to 5 (reverse-chronological)
- Score range: 1–45 (Stableford format)
- Each entry requires a value and date; course name is optional

### Draw engine
- **Random mode:** `Math.random()` picks 5 unique numbers from 1–45
- **Algorithmic mode:** Builds a weighted pool from all active subscriber scores (numbers appearing more frequently have higher draw probability); picks 5 unique
- Match evaluation: compares user's stored score values against drawn numbers
- Prize split: 40% (5-match jackpot), 35% (4-match), 25% (3-match)
- Multiple winners in same tier share the pool equally
- Unjackpotted 5-match prize rolls over to next month

### Charity contribution
- Min 10%, max 100% of subscription fee
- User selects from directory at signup (changeable any time)
- Contribution is independent of prize eligibility

### Subscription lifecycle
Stripe webhooks keep local `subscription.status` in sync:
`inactive → active` (checkout complete)
`active → past_due` (payment failed)
`active → cancelled` (user cancels)
`cancelled/past_due → inactive` (subscription deleted)

---

Built by Digital Heroes · digitalheroes.co.in
