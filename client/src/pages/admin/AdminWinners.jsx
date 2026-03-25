import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const STATUS_STYLES = {
  pending: 'badge-pending',
  verified: 'badge-active',
  paid: 'badge-paid',
  rejected: 'badge-rejected',
};

export default function AdminWinners() {
  const [winners, setWinners] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchWinners = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/admin/winners?${params}`);
      setWinners(data.winners || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      toast.error('Could not load winners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWinners(); }, [page, statusFilter]);

  const handleVerify = async (drawId, winnerId, action) => {
    setActionLoading(winnerId);
    try {
      await api.put(`/admin/draws/${drawId}/winners/${winnerId}/verify`, { action });
      toast.success(`Winner ${action}d`);
      await fetchWinners();
    } catch {
      toast.error(`Could not ${action} winner`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkPaid = async (drawId, winnerId) => {
    setActionLoading(winnerId);
    try {
      await api.put(`/admin/draws/${drawId}/winners/${winnerId}/payout`);
      toast.success('Payout marked as complete');
      await fetchWinners();
    } catch {
      toast.error('Could not mark payout');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Winners</h1>
          <p className="text-gray-400 text-sm mt-1">{total} total winner records</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input w-auto text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="paid">Paid</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <div key={i} className="card h-24 animate-pulse" />)}
        </div>
      ) : !winners.length ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🏆</p>
          <p className="text-gray-400">No winners found{statusFilter ? ' with this status' : ''}.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {winners.map(({ drawId, drawMonth, drawYear, drawnNumbers, winner }) => (
            <div key={winner._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
                {/* Winner info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center text-gray-300 text-xs font-bold">
                      {winner.user?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{winner.user?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{winner.user?.email || '—'}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-gray-400 mt-1">
                    <span>Draw: <strong className="text-white">{drawMonth}/{drawYear}</strong></span>
                    <span>Match: <strong className="text-white capitalize">{winner.matchType}</strong></span>
                    <span>Prize: <strong className="text-brand-400">£{winner.prizeAmount?.toFixed(2)}</strong></span>
                    {drawnNumbers?.length > 0 && (
                      <span className="flex items-center gap-1">
                        Numbers:
                        {drawnNumbers.map((n) => (
                          <span key={n} className="bg-dark-600 text-white font-mono text-xs px-1.5 py-0.5 rounded">{n}</span>
                        ))}
                      </span>
                    )}
                  </div>

                  {winner.proofImageUrl && (
                    <a
                      href={winner.proofImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-400 text-xs hover:text-brand-300 mt-2 inline-flex items-center gap-1"
                    >
                      📎 View proof screenshot
                    </a>
                  )}

                  {winner.adminNotes && (
                    <p className="text-xs text-gray-500 mt-1 italic">Note: {winner.adminNotes}</p>
                  )}

                  {winner.paidAt && (
                    <p className="text-xs text-brand-400 mt-1">
                      Paid: {format(new Date(winner.paidAt), 'dd MMM yyyy')}
                    </p>
                  )}
                </div>

                {/* Status + Actions */}
                <div className="flex flex-col items-end gap-3">
                  <span className={STATUS_STYLES[winner.paymentStatus] || 'badge-inactive'}>
                    {winner.paymentStatus}
                  </span>

                  <div className="flex gap-2">
                    {winner.paymentStatus === 'pending' && (
                      <>
                        <button
                          onClick={() => handleVerify(drawId, winner._id, 'approve')}
                          disabled={actionLoading === winner._id}
                          className="btn-primary text-xs py-1.5 px-3"
                        >
                          {actionLoading === winner._id ? '...' : '✓ Approve'}
                        </button>
                        <button
                          onClick={() => handleVerify(drawId, winner._id, 'reject')}
                          disabled={actionLoading === winner._id}
                          className="text-xs px-3 py-1.5 rounded-lg bg-red-900/30 text-red-400 border border-red-800/50 hover:bg-red-900/50 transition-colors"
                        >
                          ✕ Reject
                        </button>
                      </>
                    )}

                    {winner.paymentStatus === 'verified' && (
                      <button
                        onClick={() => handleMarkPaid(drawId, winner._id)}
                        disabled={actionLoading === winner._id}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        {actionLoading === winner._id ? '...' : '💸 Mark paid'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${page === p ? 'bg-brand-600 text-white' : 'bg-dark-700 text-gray-400 border border-dark-600'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
