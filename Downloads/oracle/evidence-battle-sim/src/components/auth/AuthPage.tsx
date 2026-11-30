import React, { useState } from 'react';
import { signIn, signUp, resetPassword } from '../../services/auth';

type AuthMode = 'signin' | 'signup' | 'reset';

interface AuthPageProps {
  onComplete?: () => void;
}

export function AuthPage({ onComplete }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        await signUp(email, password, displayName);
        onComplete?.(); // Navigate after successful signup
      } else if (mode === 'signin') {
        await signIn(email, password);
        onComplete?.(); // Navigate after successful signin
      } else if (mode === 'reset') {
        await resetPassword(email);
        setResetEmailSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const switchTo = (m: AuthMode) => { setMode(m); setError(''); setResetEmailSent(false); };

  return (
    <div className="min-h-screen bg-paper">
      <main className="mx-auto max-w-md px-6 py-20">
        <p className="eyebrow mb-3">Objection Oracle</p>
        <h1 className="text-4xl">{mode === 'signup' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h1>

        {mode !== 'reset' && (
          <div className="mt-8 flex gap-6 border-b border-line text-sm">
            {(['signin', 'signup'] as AuthMode[]).map(m => (
              <button key={m} onClick={() => switchTo(m)}
                className={`-mb-px border-b pb-3 ${mode === m ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}>
                {m === 'signin' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>
        )}

        {mode === 'reset' && resetEmailSent ? (
          <div className="mt-8 space-y-6">
            <p className="text-ink-soft">Check {email} for a link to reset your password.</p>
            <button onClick={() => switchTo('signin')} className="btn-secondary">Back to sign in</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {mode === 'signup' && (
              <div><label className="label">Name</label><input className="input" value={displayName} onChange={e => setDisplayName(e.target.value)} required /></div>
            )}
            <div><label className="label">Email</label><input type="email" className="input" value={email} onChange={e => setEmail(e.target.value)} required /></div>
            {mode !== 'reset' && (
              <div>
                <div className="flex items-baseline justify-between">
                  <label className="label">Password</label>
                  {mode === 'signin' && <button type="button" onClick={() => switchTo('reset')} className="text-xs text-ink-muted hover:text-ink">Forgot password?</button>}
                </div>
                <input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
              </div>
            )}
            {error && <p className="rounded-md border border-oxblood/30 bg-oxblood-tint px-4 py-3 text-sm text-oxblood">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'One moment…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
            </button>
            {mode === 'reset' && <button type="button" onClick={() => switchTo('signin')} className="btn-ghost w-full">Back to sign in</button>}
            {onComplete && mode !== 'reset' && <button type="button" onClick={onComplete} className="btn-ghost w-full">Continue without an account</button>}
          </form>
        )}
      </main>
    </div>
  );
}
