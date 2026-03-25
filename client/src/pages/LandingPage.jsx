import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

const STATS = [
  { value: '£12,400', label: 'Donated to charity' },
  { value: '340+', label: 'Active members' },
  { value: '18', label: 'Monthly draws run' },
  { value: '£4,800', label: 'Prizes paid out' },
];

const STEPS = [
  {
    num: '01',
    title: 'Subscribe',
    desc: 'Choose a monthly or yearly plan. A portion of every subscription goes straight to your chosen charity.',
    icon: '💳',
  },
  {
    num: '02',
    title: 'Enter your scores',
    desc: 'Log your last 5 Stableford scores. They form your draw entry — the better you play, the luckier you get.',
    icon: '⛳',
  },
  {
    num: '03',
    title: 'Win prizes',
    desc: 'Every month we draw 5 numbers. Match 3, 4, or all 5 to win your share of the prize pool.',
    icon: '🏆',
  },
  {
    num: '04',
    title: 'Support charity',
    desc: 'You pick which registered charity receives your contribution. Real impact, every single month.',
    icon: '💚',
  },
];

const PRIZES = [
  { match: '5 Numbers', share: '40%', label: 'Jackpot', color: 'border-amber-500 bg-amber-500/10', text: 'text-amber-400' },
  { match: '4 Numbers', share: '35%', label: 'Major prize', color: 'border-brand-500 bg-brand-500/10', text: 'text-brand-400' },
  { match: '3 Numbers', share: '25%', label: 'Prize', color: 'border-blue-500 bg-blue-500/10', text: 'text-blue-400' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand-600/10 blur-[120px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-900/60 border border-brand-700/50 text-brand-400 text-xs font-medium mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse-slow" />
            Monthly draw open · April 2026
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-bold text-white leading-[1.05] tracking-tight animate-fade-up stagger-1">
            Play golf.<br />
            <span className="text-brand-500">Give back.</span><br />
            Win prizes.
          </h1>

          <p className="mt-8 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed animate-fade-up stagger-2">
            A subscription platform that combines your love of golf with a monthly draw and real charitable giving. Every score you enter is a chance to win — and to make a difference.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up stagger-3">
            <Link to="/register" className="btn-primary text-base px-8 py-4 w-full sm:w-auto">
              Start for free →
            </Link>
            <Link to="/draws" className="btn-secondary text-base px-8 py-4 w-full sm:w-auto">
              See latest draw
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-up stagger-4">
            {STATS.map((s) => (
              <div key={s.label} className="card text-center">
                <p className="text-2xl font-display font-bold text-white">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-heading">How it works</h2>
            <p className="section-sub mx-auto">
              Four simple steps. One monthly draw. Ongoing charitable impact.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => (
              <div key={step.num} className="card relative group hover:border-dark-400 transition-colors duration-200">
                <div className="text-4xl mb-4">{step.icon}</div>
                <span className="text-xs font-mono text-gray-600 font-medium">{step.num}</span>
                <h3 className="text-lg font-display font-bold text-white mt-1 mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Prize structure ────────────────────────────────────── */}
      <section className="py-24 px-4 bg-dark-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-heading">Prize pool breakdown</h2>
            <p className="section-sub mx-auto">
              Every subscription contributes to the monthly pool. Match more numbers, win a bigger share.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {PRIZES.map((p) => (
              <div key={p.match} className={`card border ${p.color} text-center`}>
                <p className={`text-xs font-medium uppercase tracking-wider ${p.text} mb-2`}>{p.label}</p>
                <p className="text-4xl font-display font-bold text-white">{p.share}</p>
                <p className="text-gray-400 text-sm mt-1">of pool</p>
                <div className="mt-4 pt-4 border-t border-dark-600">
                  <p className="text-white font-medium text-sm">{p.match}</p>
                  <p className="text-gray-500 text-xs mt-0.5">matched from draw</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-gray-500 text-sm mt-8">
            5-match jackpot rolls over if unclaimed · prizes split equally among multiple winners
          </p>
        </div>
      </section>

      {/* ── Charity section ────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-brand-500 text-sm font-medium uppercase tracking-wider">Charitable giving</span>
              <h2 className="section-heading mt-3">You choose who benefits</h2>
              <p className="text-gray-400 mt-4 leading-relaxed">
                At least 10% of your subscription goes to a charity of your choice — chosen from our curated directory. Want to give more? Increase your contribution percentage at any time.
              </p>
              <p className="text-gray-400 mt-3 leading-relaxed">
                Your charitable contribution is completely independent of your prize eligibility. You win on your scores, you give on your values.
              </p>
              <Link to="/charities" className="btn-outline mt-8 inline-flex">
                Browse charities →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {['Health', 'Education', 'Environment', 'Community'].map((cat) => (
                <div key={cat} className="card hover:border-brand-800 transition-colors duration-200 cursor-pointer">
                  <div className="w-10 h-10 rounded-lg bg-brand-900/60 border border-brand-800 flex items-center justify-center text-brand-400 text-lg mb-3">
                    {cat === 'Health' ? '🏥' : cat === 'Education' ? '📚' : cat === 'Environment' ? '🌱' : '🤝'}
                  </div>
                  <p className="font-medium text-white text-sm">{cat}</p>
                  <p className="text-gray-500 text-xs mt-0.5">Browse charities</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="card border-brand-800 bg-gradient-to-b from-brand-900/20 to-dark-800">
            <h2 className="text-4xl font-display font-bold text-white">Ready to play?</h2>
            <p className="text-gray-400 mt-4 text-lg">
              Join hundreds of golfers already winning prizes and supporting charity every month.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-base px-8 py-4">
                Create account →
              </Link>
              <Link to="/charities" className="btn-secondary text-base px-8 py-4">
                Explore charities
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-dark-700 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2026 Golf Charity Platform · Built by <a href="https://digitalheroes.co.in" className="text-gray-400 hover:text-white transition-colors">Digital Heroes</a></p>
          <div className="flex gap-6">
            <Link to="/charities" className="hover:text-white transition-colors">Charities</Link>
            <Link to="/draws" className="hover:text-white transition-colors">Draws</Link>
            <Link to="/register" className="hover:text-white transition-colors">Get started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
