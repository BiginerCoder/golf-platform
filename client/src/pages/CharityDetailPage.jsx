import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';

export default function CharityDetailPage() {
  const { slug } = useParams();
  const [charity, setCharity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/charities/${slug}`)
      .then(({ data }) => setCharity(data.charity))
      .catch(() => toast.error('Charity not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-32">
        <div className="card h-64 animate-pulse" />
      </div>
    </div>
  );

  if (!charity) return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="text-center pt-32">
        <p className="text-gray-400">Charity not found.</p>
        <Link to="/charities" className="btn-primary mt-4 inline-flex">Back to charities</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-28 pb-20">
        <Link to="/charities" className="text-gray-400 hover:text-white text-sm flex items-center gap-1 mb-8">
          ← Back to charities
        </Link>

        {/* Header */}
        <div className="card mb-8">
          <div className="flex items-start gap-5">
            {charity.logo ? (
              <img src={charity.logo} alt={charity.name} className="w-16 h-16 rounded-xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-brand-900/50 border border-brand-800 flex items-center justify-center text-brand-400 text-2xl font-display font-bold">
                {charity.name[0]}
              </div>
            )}
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-display font-bold text-white">{charity.name}</h1>
                {charity.isFeatured && <span className="badge-active">Featured</span>}
              </div>
              <span className="text-xs text-gray-400 capitalize">{charity.category}</span>
              {charity.website && (
                <a href={charity.website} target="_blank" rel="noopener noreferrer"
                   className="text-brand-400 hover:text-brand-300 text-xs ml-4 transition-colors">
                  Visit website →
                </a>
              )}
            </div>
          </div>
          <p className="text-gray-300 mt-5 leading-relaxed">{charity.description}</p>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-dark-600">
            <div>
              <p className="text-2xl font-display font-bold text-white">
                £{(charity.totalContributions || 0).toFixed(0)}
              </p>
              <p className="text-gray-500 text-xs mt-0.5">total contributed</p>
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-white">
                {charity.totalContributors || 0}
              </p>
              <p className="text-gray-500 text-xs mt-0.5">contributors</p>
            </div>
          </div>
        </div>

        {/* Upcoming events */}
        {charity.upcomingEvents?.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-display font-bold text-white mb-4">Upcoming events</h2>
            <div className="space-y-3">
              {charity.upcomingEvents.map((evt, i) => (
                <div key={i} className="p-4 rounded-xl bg-dark-700 border border-dark-600">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-white text-sm">{evt.title}</p>
                      {evt.description && <p className="text-gray-400 text-xs mt-1">{evt.description}</p>}
                      {evt.location && <p className="text-gray-500 text-xs mt-1">📍 {evt.location}</p>}
                    </div>
                    <span className="text-brand-400 text-xs shrink-0">
                      {format(new Date(evt.date), 'dd MMM yyyy')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/subscribe" className="btn-primary text-base px-8">
            Support this charity →
          </Link>
        </div>
      </div>
    </div>
  );
}
