import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const STATUS_STYLES = {
  pending: 'badge-pending',
  verified: 'badge-active',
  paid: 'badge-paid',
  rejected: 'badge-rejected',
};

export default function WinningsOverview() {
  const { user } = useAuth();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingFor, setUploadingFor] = useState(null);

  useEffect(() => {
    api.get('/draws/my-participation')
      .then(({ data }) => setDraws(data.draws || []))
      .catch(() => toast.error('Could not load winnings'))
      .finally(() => setLoading(false));
  }, []);

  const handleProofUpload = async (drawId, winnerId, file) => {
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('drawId', drawId);
    formData.append('winnerId', winnerId);
    setUploadingFor(winnerId);
    try {
      await api.post('/draws/upload-proof', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Proof uploaded. Awaiting admin review.');
      // Refresh
      const { data } = await api.get('/draws/my-participation');
      setDraws(data.draws || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploadingFor(null);
    }
  };

  const myWins = draws.flatMap((draw) =>
    (draw.winners || [])
      .filter((w) => w.user === user?._id || w.user?._id === user?._id)
      .map((w) => ({ ...w, draw }))
  );

  if (loading) return <div className="card h-48 animate-pulse" />;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-display font-bold text-white">Winnings</h3>
        <div className="text-right">
          <p className="text-2xl font-display font-bold text-brand-400">
            £{(user?.totalWinnings || 0).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500">total won</p>
        </div>
      </div>

      {!myWins.length ? (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">🏆</p>
          <p className="text-gray-400 text-sm">No wins yet — keep entering scores!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myWins.map((win) => (
            <div key={win._id} className="p-4 rounded-xl bg-dark-700 border border-dark-600">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    {win.matchType} — {win.draw.month}/{win.draw.year}
                  </p>
                  <p className="text-brand-400 font-bold font-display text-lg mt-0.5">
                    £{win.prizeAmount?.toFixed(2)}
                  </p>
                  {win.draw.drawnNumbers && (
                    <p className="text-xs text-gray-500 mt-1">
                      Draw: {win.draw.drawnNumbers.join(', ')}
                    </p>
                  )}
                </div>
                <span className={STATUS_STYLES[win.paymentStatus] || 'badge-inactive'}>
                  {win.paymentStatus}
                </span>
              </div>

              {/* Upload proof button for pending wins */}
              {win.paymentStatus === 'pending' && !win.proofImageUrl && (
                <div className="mt-3 pt-3 border-t border-dark-500">
                  <p className="text-xs text-gray-400 mb-2">Upload proof of scores to claim prize</p>
                  <label className="btn-secondary text-xs py-1.5 px-3 cursor-pointer inline-flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    {uploadingFor === win._id ? 'Uploading...' : 'Upload screenshot'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) handleProofUpload(win.draw._id, win._id, file);
                      }}
                      disabled={uploadingFor === win._id}
                    />
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
