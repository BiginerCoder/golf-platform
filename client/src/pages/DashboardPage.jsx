import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import ScoreEntry from '../components/dashboard/ScoreEntry';
import SubscriptionCard from '../components/dashboard/SubscriptionCard';
import CharitySelector from '../components/dashboard/CharitySelector';
import WinningsOverview from '../components/dashboard/WinningsOverview';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '⊞' },
  { id: 'scores', label: 'Scores', icon: '⛳' },
  { id: 'subscription', label: 'Subscription', icon: '💳' },
  { id: 'charity', label: 'Charity', icon: '💚' },
  { id: 'winnings', label: 'Winnings', icon: '🏆' },
];

export default function DashboardPage() {
  const { user, isActive, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const setTab = (tab) => setSearchParams({ tab });

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        <div className="flex flex-col md:flex-row gap-8">

          {/* ── Sidebar ─────────────────────────────────────────── */}
          <aside className="md:w-56 shrink-0">
            <div className="card mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-800 border border-brand-700 flex items-center justify-center text-brand-300 font-display font-bold">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dark-600">
                <span className={isActive ? 'badge-active' : 'badge-inactive'}>
                  {isActive ? `${user?.subscription?.plan} · active` : 'No subscription'}
                </span>
              </div>
            </div>

            <nav className="flex flex-col gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTab(tab.id)}
                  className={`sidebar-link text-left ${activeTab === tab.id ? 'active' : ''}`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
              <button onClick={handleLogout} className="sidebar-link text-red-400 hover:text-red-300 hover:bg-red-900/20 mt-2">
                <span>↩</span>
                Log out
              </button>
            </nav>
          </aside>

          {/* ── Main content ─────────────────────────────────────── */}
          <main className="flex-1 min-w-0">

            {/* Subscription banner */}
            {!isActive && activeTab !== 'subscription' && (
              <div className="mb-6 p-4 rounded-xl bg-amber-900/20 border border-amber-700/50 flex items-center justify-between gap-4">
                <p className="text-amber-300 text-sm">
                  <strong>Subscribe</strong> to enter monthly draws and track scores.
                </p>
                <Link to="/subscribe" className="btn-primary text-sm py-2 px-4 shrink-0">Subscribe now</Link>
              </div>
            )}

            {/* Overview tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-display font-bold text-white">
                    Welcome back, {user?.name?.split(' ')[0]} 👋
                  </h1>
                  <p className="text-gray-400 text-sm mt-1">
                    Here's your platform summary.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <SubscriptionCard />
                  <WinningsOverview />
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <CharitySelector />
                  <div className="card flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-display font-bold text-white mb-2">Quick actions</h3>
                      <p className="text-gray-400 text-sm">Jump to key tasks.</p>
                    </div>
                    <div className="mt-4 space-y-2">
                      <button onClick={() => setTab('scores')} className="btn-secondary w-full text-sm justify-start gap-2">
                        ⛳ Add today's score
                      </button>
                      <Link to="/draws" className="btn-secondary w-full text-sm inline-flex justify-start gap-2">
                        🎱 View latest draw
                      </Link>
                      <Link to="/charities" className="btn-secondary w-full text-sm inline-flex justify-start gap-2">
                        💚 Browse charities
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'scores' && (
              <div>
                <h1 className="text-2xl font-display font-bold text-white mb-6">Your scores</h1>
                {isActive ? <ScoreEntry /> : (
                  <div className="card text-center py-10">
                    <p className="text-gray-400 mb-4">An active subscription is required to log scores.</p>
                    <Link to="/subscribe" className="btn-primary">Subscribe now</Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'subscription' && (
              <div>
                <h1 className="text-2xl font-display font-bold text-white mb-6">Subscription</h1>
                <div className="max-w-sm">
                  <SubscriptionCard />
                </div>
              </div>
            )}

            {activeTab === 'charity' && (
              <div>
                <h1 className="text-2xl font-display font-bold text-white mb-6">Charity preference</h1>
                <div className="max-w-md">
                  <CharitySelector />
                </div>
              </div>
            )}

            {activeTab === 'winnings' && (
              <div>
                <h1 className="text-2xl font-display font-bold text-white mb-6">Winnings</h1>
                <WinningsOverview />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
