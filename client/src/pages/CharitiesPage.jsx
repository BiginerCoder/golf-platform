import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';

const CATEGORIES = ['All', 'health', 'education', 'environment', 'sport', 'community', 'other'];

export default function CharitiesPage() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCharities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      const { data } = await api.get(`/charities?${params}`);
      setCharities(data.charities || []);
      setTotalPages(data.pages || 1);
    } catch {
      toast.error('Could not load charities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCharities(); }, [page, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCharities();
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 pt-28 pb-20">
        <div className="mb-12">
          <h1 className="section-heading">Supported charities</h1>
          <p className="section-sub">Choose who receives your monthly contribution. Every subscription makes a difference.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <input
              type="text"
              className="input flex-1"
              placeholder="Search charities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn-secondary px-4">Search</button>
          </form>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => { setCategory(cat === 'All' ? '' : cat); setPage(1); }}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  (category === '' && cat === 'All') || category === cat
                    ? 'bg-brand-600 text-white'
                    : 'bg-dark-700 text-gray-400 hover:text-white border border-dark-600'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="card h-52 animate-pulse" />
            ))}
          </div>
        ) : !charities.length ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-400">No charities found. Try adjusting your search.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {charities.map((c) => (
              <Link
                key={c._id}
                to={`/charities/${c.slug}`}
                className="card hover:border-dark-400 transition-all duration-200 group block"
              >
                {c.isFeatured && (
                  <span className="badge-active text-xs mb-3 inline-flex">Featured</span>
                )}
                <div className="flex items-start gap-3 mb-3">
                  {c.logo ? (
                    <img src={c.logo} alt={c.name} className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-brand-900/50 border border-brand-800 flex items-center justify-center text-brand-400 text-xl font-display font-bold">
                      {c.name[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="font-display font-bold text-white group-hover:text-brand-400 transition-colors">
                      {c.name}
                    </h3>
                    <span className="text-xs text-gray-500 capitalize">{c.category}</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed line-clamp-2">
                  {c.shortDescription || c.description}
                </p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-600">
                  <span className="text-xs text-gray-500">{c.totalContributors || 0} contributors</span>
                  <span className="text-brand-400 text-xs font-medium group-hover:translate-x-0.5 transition-transform">
                    View charity →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  page === p ? 'bg-brand-600 text-white' : 'bg-dark-700 text-gray-400 hover:text-white border border-dark-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
