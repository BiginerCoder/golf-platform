import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../utils/api';

export default function ScoreEntry() {
  const [scores, setScores] = useState([]);
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchScores = async () => {
    try {
      const { data } = await api.get('/scores/me');
      setScores(data.entries || []);
      setAverage(data.average || 0);
    } catch {
      toast.error('Could not load scores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchScores(); }, []);

  const onSubmit = async ({ value, date, course }) => {
    setSubmitting(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/scores/${editingId}`, { value: Number(value), date, course });
        setScores(data.entries);
        toast.success('Score updated');
        setEditingId(null);
      } else {
        const { data } = await api.post('/scores', { value: Number(value), date, course });
        setScores(data.entries);
        setAverage(data.average);
        toast.success('Score added');
      }
      reset();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not save score');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (entry) => {
    setEditingId(entry._id);
    setValue('value', entry.value);
    setValue('date', format(new Date(entry.date), 'yyyy-MM-dd'));
    setValue('course', entry.course || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this score?')) return;
    try {
      const { data } = await api.delete(`/scores/${id}`);
      setScores(data.entries);
      toast.success('Score deleted');
    } catch {
      toast.error('Could not delete score');
    }
  };

  const cancelEdit = () => { setEditingId(null); reset(); };

  if (loading) return <div className="card animate-pulse h-48" />;

  return (
    <div className="space-y-6">
      {/* Score entry form */}
      <div className="card">
        <h3 className="text-lg font-display font-bold text-white mb-5">
          {editingId ? 'Edit score' : 'Add new score'}
        </h3>
        <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Stableford score (1–45)</label>
            <input
              type="number"
              min="1"
              max="45"
              className="input"
              placeholder="e.g. 32"
              {...register('value', {
                required: 'Score required',
                min: { value: 1, message: 'Min 1' },
                max: { value: 45, message: 'Max 45' },
              })}
            />
            {errors.value && <p className="text-red-400 text-xs mt-1">{errors.value.message}</p>}
          </div>
          <div>
            <label className="label">Date played</label>
            <input
              type="date"
              className="input"
              {...register('date', { required: 'Date required' })}
            />
            {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date.message}</p>}
          </div>
          <div>
            <label className="label">Course (optional)</label>
            <input type="text" className="input" placeholder="Course name" {...register('course')} />
          </div>
          <div className="sm:col-span-3 flex gap-3">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Update score' : 'Add score'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* Scores list */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-display font-bold text-white">Your scores</h3>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Average:</span>
            <span className="text-brand-400 font-bold font-display text-lg">{average || '—'}</span>
          </div>
        </div>

        {!scores.length ? (
          <div className="text-center py-10">
            <p className="text-4xl mb-3">⛳</p>
            <p className="text-gray-400 text-sm">No scores yet. Add your first Stableford score above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {scores.map((entry, i) => (
              <div key={entry._id} className="flex items-center justify-between p-4 rounded-xl bg-dark-700 border border-dark-600">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-dark-600 border border-dark-500 flex items-center justify-center">
                    <span className="font-display font-bold text-white text-sm">{entry.value}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {entry.course || 'No course specified'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {format(new Date(entry.date), 'dd MMM yyyy')}
                      {i === 0 && <span className="ml-2 text-brand-500">· Latest</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(entry)}
                    className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(entry._id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-colors"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-600 text-center pt-2">
              {scores.length}/5 scores stored · newest score replaces oldest when full
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
