import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function SubscriptionCard() {
  const { user, refreshUser } = useAuth();
  const sub = user?.subscription;
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    if (!confirm('Cancel your subscription? You will retain access until the end of the billing period.')) return;
    setLoading(true);
    try {
      await api.post('/subscriptions/cancel');
      await refreshUser();
      toast.success('Subscription cancelled. Access continues until period end.');
    } catch {
      toast.error('Could not cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  const handlePortal = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/subscriptions/portal');
      window.location.href = data.portalUrl;
    } catch {
      toast.error('Could not open billing portal');
    } finally {
      setLoading(false);
    }
  };

  const isActive = sub?.status === 'active';
  const isCancelled = sub?.status === 'cancelled';
  const isPastDue = sub?.status === 'past_due';

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-5">
        <h3 className="text-lg font-display font-bold text-white">Subscription</h3>
        {isActive && <span className="badge-active">Active</span>}
        {isCancelled && <span className="badge-inactive">Cancelled</span>}
        {isPastDue && <span className="badge-pending">Payment due</span>}
        {!sub?.status || sub.status === 'inactive' ? <span className="badge-inactive">Inactive</span> : null}
      </div>

      {!isActive && !isCancelled && !isPastDue ? (
        <div className="text-center py-6">
          <p className="text-gray-400 text-sm mb-4">Subscribe to enter monthly draws.</p>
          <Link to="/subscribe" className="btn-primary">Choose a plan</Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Plan</span>
            <span className="text-white capitalize">{sub.plan || '—'}</span>
          </div>
          {sub.currentPeriodEnd && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">{isCancelled ? 'Access until' : 'Renews'}</span>
              <span className="text-white">{format(new Date(sub.currentPeriodEnd), 'dd MMM yyyy')}</span>
            </div>
          )}

          <div className="pt-4 border-t border-dark-600 flex flex-wrap gap-3">
            <button onClick={handlePortal} disabled={loading} className="btn-secondary text-sm py-2">
              Manage billing
            </button>
            {isActive && (
              <button onClick={handleCancel} disabled={loading} className="text-sm text-red-400 hover:text-red-300 transition-colors">
                Cancel subscription
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
