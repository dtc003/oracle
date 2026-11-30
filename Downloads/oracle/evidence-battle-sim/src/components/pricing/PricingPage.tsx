import { useState } from 'react';
import { SUBSCRIPTION_PLANS } from '../../config/subscriptionPlans';
import { createCheckoutSession } from '../../services/stripe';
import { User, SubscriptionTier } from '../../types';
import { BackLink, Page, Spinner } from '../ui';

interface PricingPageProps {
  user: User | null;
  onClose?: () => void;
}

export function PricingPage({ user, onClose }: PricingPageProps) {
  const [loading, setLoading] = useState<SubscriptionTier | null>(null);
  const [error, setError] = useState('');
  const currentTier = user?.subscription.tier || 'FREE';

  const upgrade = async (tier: Exclude<SubscriptionTier, 'FREE'>) => {
    setLoading(tier);
    setError('');
    try {
      const { error: checkoutError } = await createCheckoutSession(tier, user?.id || 'anonymous', user?.email || '');
      if (checkoutError) setError(checkoutError);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout');
    } finally {
      setLoading(null);
    }
  };

  const plans = [SUBSCRIPTION_PLANS.FREE, SUBSCRIPTION_PLANS.PRO, SUBSCRIPTION_PLANS.PREMIUM];

  return (
    <Page>
      {onClose && <BackLink onClick={onClose} />}
      <p className="eyebrow mb-3">Pricing</p>
      <h1 className="max-w-2xl text-5xl leading-tight">Practice free. Go Pro to train the way you'll compete.</h1>

      {error && <p className="mt-8 rounded-md border border-oxblood/30 bg-oxblood-tint px-4 py-3 text-sm text-oxblood">{error}</p>}

      <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {plans.map(p => {
          const current = currentTier === p.tier;
          const featured = p.tier === 'PRO';
          return (
            <div key={p.tier} className={`flex flex-col p-8 ${featured ? 'bg-ink text-paper' : 'bg-surface'}`}>
              <div className="flex items-center justify-between">
                <p className={`eyebrow ${featured ? 'text-paper/60' : ''}`}>{p.name}</p>
                {current && <span className={`text-[10px] font-semibold tracking-wide ${featured ? 'text-paper/70' : 'text-ink-muted'}`}>CURRENT PLAN</span>}
              </div>
              <p className="mt-6 font-serif text-5xl">
                ${(p.price / 100).toFixed(p.price % 100 ? 2 : 0)}
                <span className={`ml-1 font-sans text-sm ${featured ? 'text-paper/60' : 'text-ink-muted'}`}>/{p.interval}</span>
              </p>
              <ul className={`mt-8 flex-1 space-y-3 text-sm ${featured ? 'text-paper/85' : 'text-ink-soft'}`}>
                {p.features.map(f => (
                  <li key={f} className="flex gap-3">
                    <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8.5l3 3 7-7" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                {p.tier === 'FREE' ? (
                  <button onClick={onClose} className="btn-secondary w-full py-3" disabled={!onClose}>{current ? 'Keep practicing' : 'Included'}</button>
                ) : (
                  <button onClick={() => upgrade(p.tier as Exclude<SubscriptionTier, 'FREE'>)} disabled={current || loading !== null}
                    className={`btn w-full py-3 ${featured ? 'bg-paper text-ink hover:bg-white' : 'bg-ink text-paper hover:bg-ink-soft'}`}>
                    {loading === p.tier ? <><Spinner /> Opening checkout</> : current ? 'Your plan' : `Choose ${p.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-ink-muted">Secure checkout through Stripe. Cancel anytime from your account page.</p>
    </Page>
  );
}
