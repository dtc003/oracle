import React, { useState, useEffect } from 'react';
import { signUp } from '../../services/auth';
import { auth } from '../../services/firebase';

interface SignupAfterPaymentProps {
  onComplete: () => void;
}

export function SignupAfterPayment({ onComplete }: SignupAfterPaymentProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [tier, setTier] = useState<'PRO' | 'PREMIUM'>('PRO');

  // Get session ID from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const session = params.get('session_id');
    if (session) {
      setSessionId(session);
      // Fetch session details to get the tier
      fetchSessionDetails(session);
    }
  }, []);

  const fetchSessionDetails = async (sessionId: string) => {
    try {
      // Call backend to get session details
      const response = await fetch('/api/get-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });

      const data = await response.json();
      if (data.tier) {
        setTier(data.tier);
      }
    } catch (err) {
      console.error('Error fetching session details:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Create account with FREE tier first
      const user = await signUp(email, password, displayName);

      // Claim the paid checkout server-side (clients can't set their own tier)
      if (sessionId) {
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch('/api/claim-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ sessionId })
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || 'Account created, but we could not apply your payment. Contact support.');
        }
        void user;
      }

      // Navigate to home with upgraded account
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <main className="mx-auto max-w-md px-6 py-20">
        <p className="eyebrow mb-3">Payment received</p>
        <h1 className="text-4xl">Create your account</h1>
        <p className="mt-3 text-ink-muted">You've upgraded to {tier === 'PREMIUM' ? 'Pro Annual' : 'Pro'}. Create an account to attach it to.</p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          <div><label className="label">Name</label><input className="input" value={displayName} onChange={e => setDisplayName(e.target.value)} required /></div>
          <div><label className="label">Email</label><input type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div><label className="label">Password</label><input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} /></div>
          {error && <p className="rounded-md border border-oxblood/30 bg-oxblood-tint px-4 py-3 text-sm text-oxblood">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
      </main>
    </div>
  );
}
