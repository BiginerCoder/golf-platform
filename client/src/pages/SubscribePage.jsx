import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Navbar from '../components/common/Navbar';

const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '£10',
    period: '/month',
    features: [
      'Monthly draw entry',
      'Stableford score tracking',
      'Charity contribution (10%+)',
      'Winner prize eligibility',
    ],
    highlight: false,
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '£96',
    period: '/year',
    badge: 'Save 20%',
    features: [
      'All Monthly features',
      '2 months free',
      'Priority winner verification',
      'Annual charity report',
    ],
    highlight: true,
  },
];

export default function SubscribePage() {
  const { user, isActive } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  if (isActive) {
    return (
      <div className="min-h-screen bg-dark-900">
        <Navbar />
        <div className="pt-32 px-4 text-center">
          <div className="card max-w-md mx-auto">
            <div className="text-4xl mb-4">✅</div>
            <h2 className="text-xl font-display font-bold text-white">You're already subscribed</h2>
            <p className="text-gray-400 mt-2 text-sm">Your {user.subscription.plan} subscription is active.</p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary mt-6 w-full">
              Go to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubscribe = async (plan) => {
    setLoading(plan);
    try {
      const { data } = await api.post('/subscriptions/create-checkout', { plan });
      window.location.href = data.sessionUrl;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not start checkout');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />

      <div className="pt-32 pb-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="text-4xl font-display font-bold text-white">Choose your plan</h1>
            <p className="text-gray-400 mt-3 text-lg">
              Subscribe to enter monthly draws and support your chosen charity.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`card relative transition-all duration-200 hover:border-dark-400 ${
                  plan.highlight ? 'border-brand-700 bg-brand-900/10' : ''
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 badge-active text-xs px-3 py-1">
                    {plan.badge}
                  </span>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-display font-bold text-white">{plan.name}</h3>
                  <div className="mt-3 flex items-end gap-1">
                    <span className="text-4xl font-display font-bold text-white">{plan.price}</span>
                    <span className="text-gray-400 pb-1">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-gray-300">
                      <span className="text-brand-500 mt-0.5 shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={loading !== null}
                  className={plan.highlight ? 'btn-primary w-full' : 'btn-secondary w-full'}
                >
                  {loading === plan.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Redirecting...
                    </span>
                  ) : `Subscribe ${plan.name}`}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <p className="text-gray-500 text-sm">
              Secure payments via Stripe · Cancel anytime · 10% minimum to charity
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
