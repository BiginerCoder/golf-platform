import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function AdminDraws() {
  const [simulation, setSimulation] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishResult, setPublishResult] = useState(null);

  const { register: regSim, handleSubmit: handleSim } = useForm({
    defaultValues: { drawType: 'random' },
  });

  const { register: regPub, handleSubmit: handlePub, watch } = useForm({
    defaultValues: {
      drawType: 'random',
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      prizePoolTotal: 0,
      rolledOverAmount: 0,
    },
  });

  const onSimulate = async (vals) => {
    setSimLoading(true);
    setSimulation(null);
    try {
      const { data } = await api.post('/admin/draws/simulate', vals);
      setSimulation(data.simulation);
      toast.success('Simulation complete');
    } catch {
      toast.error('Simulation failed');
    } finally {
      setSimLoading(false);
    }
  };

  const onPublish = async (vals) => {
    if (!confirm(`Publish draw for ${vals.month}/${vals.year}? This cannot be undone.`)) return;
    setPublishLoading(true);
    setPublishResult(null);
    try {
      const { data } = await api.post('/admin/draws/publish', {
        ...vals,
        prizePoolTotal: Number(vals.prizePoolTotal),
        rolledOverAmount: Number(vals.rolledOverAmount),
      });
      setPublishResult(data);
      toast.success(`Draw published! ${data.winnersCount} winners.`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not publish draw');
    } finally {
      setPublishLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-display font-bold text-white">Draw management</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Simulate */}
        <div className="card">
          <h2 className="font-display font-bold text-white mb-1">Simulate draw</h2>
          <p className="text-gray-400 text-sm mb-5">Run a preview draw to see expected winners before publishing.</p>

          <form onSubmit={handleSim(onSimulate)} className="space-y-4">
            <div>
              <label className="label">Draw type</label>
              <select className="input" {...regSim('drawType')}>
                <option value="random">Random (lottery-style)</option>
                <option value="algorithmic">Algorithmic (score-weighted)</option>
              </select>
            </div>
            <div>
              <label className="label">Month</label>
              <input type="number" min="1" max="12" className="input" {...regSim('month')} defaultValue={new Date().getMonth() + 1} />
            </div>
            <div>
              <label className="label">Year</label>
              <input type="number" min="2024" className="input" {...regSim('year')} defaultValue={new Date().getFullYear()} />
            </div>
            <button type="submit" className="btn-secondary w-full" disabled={simLoading}>
              {simLoading ? 'Simulating...' : 'Run simulation'}
            </button>
          </form>

          {simulation && (
            <div className="mt-5 pt-5 border-t border-dark-600">
              <p className="text-sm font-medium text-white mb-3">Simulation result</p>
              <div className="flex gap-3 mb-3">
                {simulation.drawnNumbers.map((n) => (
                  <div key={n} className="w-9 h-9 rounded-full bg-dark-600 border border-dark-500 flex items-center justify-center text-white font-bold text-sm">
                    {n}
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">5-match winners</span>
                  <span className="text-amber-400 font-bold">{simulation.expectedWinners.fiveMatch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">4-match winners</span>
                  <span className="text-brand-400 font-bold">{simulation.expectedWinners.fourMatch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">3-match winners</span>
                  <span className="text-blue-400 font-bold">{simulation.expectedWinners.threeMatch}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Publish */}
        <div className="card">
          <h2 className="font-display font-bold text-white mb-1">Publish draw</h2>
          <p className="text-gray-400 text-sm mb-5">
            This runs the official draw and notifies winners. <strong className="text-red-400">Cannot be undone.</strong>
          </p>

          <form onSubmit={handlePub(onPublish)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Month</label>
                <input type="number" min="1" max="12" className="input" {...regPub('month')} />
              </div>
              <div>
                <label className="label">Year</label>
                <input type="number" min="2024" className="input" {...regPub('year')} />
              </div>
            </div>
            <div>
              <label className="label">Draw type</label>
              <select className="input" {...regPub('drawType')}>
                <option value="random">Random</option>
                <option value="algorithmic">Algorithmic</option>
              </select>
            </div>
            <div>
              <label className="label">Prize pool total (£)</label>
              <input type="number" min="0" step="0.01" className="input" placeholder="e.g. 340.00" {...regPub('prizePoolTotal')} />
            </div>
            <div>
              <label className="label">Rolled over jackpot (£)</label>
              <input type="number" min="0" step="0.01" className="input" placeholder="0 if no rollover" {...regPub('rolledOverAmount')} />
            </div>
            <button type="submit" className="btn-primary w-full bg-red-700 hover:bg-red-600" disabled={publishLoading}>
              {publishLoading ? 'Publishing...' : '🚀 Publish official draw'}
            </button>
          </form>

          {publishResult && (
            <div className="mt-5 pt-5 border-t border-dark-600">
              <p className="text-brand-400 font-medium text-sm mb-3">✅ Draw published successfully</p>
              <div className="flex gap-2 mb-3">
                {publishResult.draw?.drawnNumbers?.map((n) => (
                  <div key={n} className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-sm">{n}</div>
                ))}
              </div>
              <p className="text-sm text-gray-400">{publishResult.winnersCount} winner(s) — emails sent.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
