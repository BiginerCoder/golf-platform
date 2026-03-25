import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function CharitySelector() {
  const { user, refreshUser } = useAuth();
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(user?.charity?.selected?._id || user?.charity?.selected || '');
  const [contribution, setContribution] = useState(user?.charity?.contributionPercentage || 10);

  useEffect(() => {
    api.get('/charities?limit=50')
      .then(({ data }) => setCharities(data.charities || []))
      .catch(() => toast.error('Could not load charities'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!selected) return toast.error('Please select a charity');
    setSaving(true);
    try {
      await api.put('/charities/select', {
        charityId: selected,
        contributionPercentage: Number(contribution),
      });
      await refreshUser();
      toast.success('Charity preference saved');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const currentCharity = charities.find((c) => c._id === selected);

  return (
    <div className="card">
      <h3 className="text-lg font-display font-bold text-white mb-5">Charity contribution</h3>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-dark-700 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Selected charity display */}
          {currentCharity && (
            <div className="p-4 rounded-xl bg-brand-900/20 border border-brand-800">
              <p className="text-xs text-brand-400 font-medium mb-1">Currently supporting</p>
              <p className="text-white font-medium">{currentCharity.name}</p>
              <p className="text-gray-400 text-xs mt-1">{currentCharity.shortDescription}</p>
            </div>
          )}

          {/* Charity picker */}
          <div>
            <label className="label">Select charity</label>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="input"
            >
              <option value="">Choose a charity...</option>
              {charities.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Contribution slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Contribution percentage</label>
              <span className="text-brand-400 font-bold font-display text-lg">{contribution}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={contribution}
              onChange={(e) => setContribution(Number(e.target.value))}
              className="w-full accent-brand-500"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>10% minimum</span>
              <span>100%</span>
            </div>
          </div>

          <button onClick={handleSave} disabled={saving || !selected} className="btn-primary w-full">
            {saving ? 'Saving...' : 'Save charity preference'}
          </button>
        </div>
      )}
    </div>
  );
}
