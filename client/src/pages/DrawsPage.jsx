import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DrawsPage() {
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/draws'), api.get('/draws/history?limit=6')])
      .then(([latestRes, histRes]) => {
        setLatest(latestRes.data.draw);
        setHistory(histRes.data.draws || []);
      })
      .catch(() => toast.error('Could not load draws'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-28 pb-20">
        <div className="mb-12">
          <h1 className="section-heading">Monthly draws</h1>
          <p className="section-sub">5 numbers drawn each month. Match 3, 4, or all 5 to win.</p>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="card h-52 animate-pulse" />
            <div className="card h-32 animate-pulse" />
          </div>
        ) : !latest ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">🎱</p>
            <p className="text-white font-display font-bold text-lg">No draws published yet</p>
            <p className="text-gray-400 text-sm mt-2">Check back after the first monthly draw.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Latest draw */}
            <div className="card border-brand-800 bg-brand-900/10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-xs text-brand-400 font-medium uppercase tracking-wider">Latest draw</span>
                  <h2 className="text-xl font-display font-bold text-white mt-1">
                    {MONTH_NAMES[(latest.month || 1) - 1]} {latest.year}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-display font-bold text-brand-400">
                    £{(latest.prizePool?.total || 0).toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">total pool</p>
                </div>
              </div>

              {/* Drawn numbers */}
              <div>
                <p className="text-xs text-gray-500 mb-3">Drawn numbers</p>
                <div className="flex gap-3 flex-wrap">
                  {(latest.drawnNumbers || []).map((n) => (
                    <div key={n} className="w-12 h-12 rounded-full bg-brand-600 flex items-center justify-center text-white font-display font-bold text-lg shadow-lg shadow-brand-900/50">
                      {n}
                    </div>
                  ))}
                </div>
              </div>

              {/* Prize breakdown */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-dark-600">
                <div className="text-center">
                  <p className="text-amber-400 font-display font-bold text-xl">
                    £{(latest.prizePool?.fiveMatch || 0).toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">5 match (jackpot)</p>
                  {latest.prizePool?.isJackpotRolledOver && (
                    <p className="text-xs text-amber-600 mt-0.5">Rolled over ↻</p>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-brand-400 font-display font-bold text-xl">
                    £{(latest.prizePool?.fourMatch || 0).toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">4 match</p>
                </div>
                <div className="text-center">
                  <p className="text-blue-400 font-display font-bold text-xl">
                    £{(latest.prizePool?.threeMatch || 0).toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">3 match</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-dark-600 flex items-center justify-between text-xs text-gray-500">
                <span>{latest.activeSubscriberCount || 0} participants</span>
                <span>{latest.winners?.length || 0} winner{latest.winners?.length !== 1 ? 's' : ''}</span>
                {latest.publishedAt && <span>Published {format(new Date(latest.publishedAt), 'dd MMM yyyy')}</span>}
              </div>
            </div>

            {/* Draw history */}
            {history.length > 1 && (
              <div className="card">
                <h3 className="text-lg font-display font-bold text-white mb-5">Draw history</h3>
                <div className="space-y-3">
                  {history.slice(1).map((draw) => (
                    <div key={draw._id} className="flex items-center justify-between p-4 rounded-xl bg-dark-700 border border-dark-600">
                      <div>
                        <p className="text-sm font-medium text-white">
                          {MONTH_NAMES[(draw.month || 1) - 1]} {draw.year}
                        </p>
                        <div className="flex gap-2 mt-1">
                          {(draw.drawnNumbers || []).map((n) => (
                            <span key={n} className="text-xs font-mono bg-dark-600 text-gray-300 px-1.5 py-0.5 rounded">{n}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-brand-400 font-medium text-sm">£{(draw.prizePool?.total || 0).toFixed(0)}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{draw.winners?.length || 0} winners</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
