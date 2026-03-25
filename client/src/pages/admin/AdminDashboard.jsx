import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Could not load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <h1 className="text-2xl font-display font-bold text-white mb-8">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array(4).fill(0).map((_, i) => <div key={i} className="card h-24 animate-pulse" />)}
      </div>
    </div>
  );

  const STAT_CARDS = [
    { label: 'Total users', value: stats?.stats?.totalUsers || 0, icon: '👥', link: '/admin/users' },
    { label: 'Active subscribers', value: stats?.stats?.activeSubscribers || 0, icon: '✅', link: '/admin/users?status=active' },
    { label: 'Charities', value: stats?.stats?.totalCharities || 0, icon: '💚', link: '/admin/charities' },
    { label: 'Latest draw', value: stats?.stats?.latestDrawMonth || '—', icon: '🎱', link: '/admin/draws' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-display font-bold text-white">Dashboard</h1>
        <Link to="/admin/draws" className="btn-primary text-sm py-2 px-4">Run draw →</Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((s) => (
          <Link key={s.label} to={s.link} className="card hover:border-dark-400 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <span className="text-xl">{s.icon}</span>
            </div>
            <p className="text-2xl font-display font-bold text-white">{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent users */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-white">Recent signups</h2>
          <Link to="/admin/users" className="text-brand-400 text-sm hover:text-brand-300">View all →</Link>
        </div>

        {!stats?.recentUsers?.length ? (
          <p className="text-gray-400 text-sm">No users yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.recentUsers.map((u) => (
              <div key={u._id} className="flex items-center justify-between p-3 rounded-xl bg-dark-700 border border-dark-600">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center text-gray-300 text-xs font-display font-bold">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={u.subscription?.status === 'active' ? 'badge-active' : 'badge-inactive'}>
                    {u.subscription?.status || 'inactive'}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{format(new Date(u.createdAt), 'dd MMM yyyy')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
