import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function AdminReports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/reports')
      .then(({ data }) => setReports(data))
      .catch(() => toast.error('Could not load reports'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <h1 className="text-2xl font-display font-bold text-white mb-8">Reports & analytics</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => <div key={i} className="card h-32 animate-pulse" />)}
      </div>
    </div>
  );

  const subByPlan = reports?.subscriptionsByPlan || [];
  const charityData = reports?.charityContributions || [];
  const drawStats = reports?.drawStatistics || {};

  const totalActive = subByPlan.reduce((acc, s) => acc + s.count, 0);

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-white mb-8">Reports & analytics</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Draw stats */}
        <div className="card">
          <h3 className="font-display font-bold text-white mb-4">Draw statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total draws run</span>
              <span className="text-white font-bold">{drawStats.totalDraws || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total prize pool</span>
              <span className="text-brand-400 font-bold">£{(drawStats.totalPrizePool || 0).toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Avg subscribers/draw</span>
              <span className="text-white font-bold">{Math.round(drawStats.avgSubscribers || 0)}</span>
            </div>
          </div>
        </div>

        {/* Subscriptions by plan */}
        <div className="card">
          <h3 className="font-display font-bold text-white mb-4">Subscriptions by plan</h3>
          {!subByPlan.length ? (
            <p className="text-gray-400 text-sm">No active subscriptions.</p>
          ) : (
            <div className="space-y-3">
              {subByPlan.map((s) => (
                <div key={s._id || 'unknown'}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400 capitalize">{s._id || 'Unknown'}</span>
                    <span className="text-white font-bold">{s.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-dark-600 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all duration-500"
                      style={{ width: totalActive ? `${(s.count / totalActive) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-500 pt-1">{totalActive} total active</p>
            </div>
          )}
        </div>

        {/* Top charities */}
        <div className="card">
          <h3 className="font-display font-bold text-white mb-4">Top charities</h3>
          {!charityData.length ? (
            <p className="text-gray-400 text-sm">No charity data yet.</p>
          ) : (
            <div className="space-y-3">
              {charityData.slice(0, 5).map((c) => (
                <div key={c._id} className="flex items-start justify-between gap-2 text-sm">
                  <div>
                    <p className="text-white font-medium text-xs">{c.charityName}</p>
                    <p className="text-gray-500 text-xs">{c.contributors} contributors</p>
                  </div>
                  <span className="text-brand-400 font-bold text-xs shrink-0">
                    {Math.round(c.avgContribution || 0)}% avg
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full charity contribution table */}
      {charityData.length > 0 && (
        <div className="card overflow-hidden p-0">
          <div className="px-6 py-4 border-b border-dark-600">
            <h3 className="font-display font-bold text-white">Charity contributions breakdown</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-600">
                <th className="text-left text-xs text-gray-500 font-medium px-6 py-3">Charity</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Contributors</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Avg contribution %</th>
              </tr>
            </thead>
            <tbody>
              {charityData.map((c) => (
                <tr key={c._id} className="border-b border-dark-700 hover:bg-dark-700 transition-colors">
                  <td className="px-6 py-3 text-sm text-white font-medium">{c.charityName}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{c.contributors}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-24 h-1.5 rounded-full bg-dark-600">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${Math.min(c.avgContribution || 0, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm text-brand-400 font-bold">
                        {Math.round(c.avgContribution || 0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
