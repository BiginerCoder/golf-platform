import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const CATEGORIES = ['health', 'education', 'environment', 'sport', 'community', 'other'];

const EMPTY_FORM = {
  name: '', shortDescription: '', description: '', category: 'health',
  website: '', isFeatured: false,
};

export default function AdminCharities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ defaultValues: EMPTY_FORM });

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/charities?limit=50');
      setCharities(data.charities || []);
    } catch {
      toast.error('Could not load charities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => {
    setEditingId(null);
    reset(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (charity) => {
    setEditingId(charity._id);
    reset({
      name: charity.name,
      shortDescription: charity.shortDescription || '',
      description: charity.description,
      category: charity.category,
      website: charity.website || '',
      isFeatured: charity.isFeatured,
    });
    setShowForm(true);
  };

  const onSubmit = async (vals) => {
    setSaving(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/admin/charities/${editingId}`, vals);
        setCharities((prev) => prev.map((c) => c._id === editingId ? data.charity : c));
        toast.success('Charity updated');
      } else {
        const { data } = await api.post('/admin/charities', vals);
        setCharities((prev) => [...prev, data.charity]);
        toast.success('Charity created');
      }
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not save charity');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this charity? It will be hidden from users.')) return;
    try {
      await api.delete(`/admin/charities/${id}`);
      setCharities((prev) => prev.filter((c) => c._id !== id));
      toast.success('Charity removed');
    } catch {
      toast.error('Could not remove charity');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Charities</h1>
          <p className="text-gray-400 text-sm mt-1">{charities.length} active charities</p>
        </div>
        <button onClick={openCreate} className="btn-primary text-sm py-2 px-4">+ Add charity</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* List */}
        <div className={`${showForm ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          {loading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {Array(4).fill(0).map((_, i) => <div key={i} className="card h-36 animate-pulse" />)}
            </div>
          ) : !charities.length ? (
            <div className="card text-center py-12">
              <p className="text-gray-400">No charities yet. Add one to get started.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {charities.map((c) => (
                <div key={c._id} className="card hover:border-dark-400 transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-white text-sm">{c.name}</h3>
                        {c.isFeatured && <span className="badge-active text-xs">Featured</span>}
                      </div>
                      <span className="text-xs text-gray-500 capitalize">{c.category}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">{c.shortDescription || c.description}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-600 text-xs text-gray-500">
                    <span>{c.totalContributors || 0} contributors</span>
                    <span>£{(c.totalContributions || 0).toFixed(0)} raised</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form panel */}
        {showForm && (
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-white text-sm">
                {editingId ? 'Edit charity' : 'New charity'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xs">✕</button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Name *</label>
                <input className="input" placeholder="Charity name"
                  {...register('name', { required: 'Name required' })} />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="label">Short description</label>
                <input className="input" placeholder="One-line summary (200 chars max)"
                  {...register('shortDescription')} />
              </div>

              <div>
                <label className="label">Full description *</label>
                <textarea rows={4} className="input resize-none" placeholder="Detailed description..."
                  {...register('description', { required: 'Description required' })} />
                {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
              </div>

              <div>
                <label className="label">Category</label>
                <select className="input" {...register('category')}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Website URL</label>
                <input type="url" className="input" placeholder="https://..." {...register('website')} />
              </div>

              <div className="flex items-center gap-3">
                <input type="checkbox" id="featured" className="w-4 h-4 accent-brand-500"
                  {...register('isFeatured')} />
                <label htmlFor="featured" className="text-sm text-gray-300">Feature on homepage</label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 text-sm" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
