import { useState } from 'react';
import { sendFeedback } from '../services/feedback';
import { Spinner } from './ui';

/** Floating feedback button + modal, available on every screen and for every tier. */
export function FeedbackWidget({ email }: { email?: string | null }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [contact, setContact] = useState(email || '');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const close = () => { setOpen(false); setTimeout(() => { setDone(false); setMessage(''); setRating(null); setError(''); }, 200); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 2) return;
    setBusy(true); setError('');
    const r = await sendFeedback({ message: message.trim(), email: contact.trim() || undefined, rating: rating ?? undefined, page: window.location.pathname });
    setBusy(false);
    if (r.error) { setError(r.error); return; }
    setDone(true);
  };

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink shadow-sm transition-colors hover:border-ink"
        aria-label="Send feedback">
        Feedback
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-ink/20 p-5 sm:items-center sm:justify-center" onClick={close}>
          <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            {done ? (
              <div className="text-center">
                <h2 className="text-2xl">Thank you</h2>
                <p className="mt-2 text-ink-muted">Your feedback went straight to the team.</p>
                <button onClick={close} className="btn-primary mt-6 w-full">Close</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-2xl">Send feedback</h2>
                  <button type="button" onClick={close} className="btn-ghost text-sm">Close</button>
                </div>
                <p className="text-sm text-ink-muted">Bugs, ideas, what's confusing — anything helps.</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button type="button" key={n} onClick={() => setRating(n === rating ? null : n)}
                      className={`text-2xl leading-none ${rating && n <= rating ? 'text-ink' : 'text-line-strong hover:text-ink-faint'}`} aria-label={`${n} stars`}>★</button>
                  ))}
                </div>
                <textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} autoFocus placeholder="What's on your mind?"
                  className="input resize-none" />
                <input value={contact} onChange={e => setContact(e.target.value)} placeholder="Email (optional, if you'd like a reply)" className="input" />
                {error && <p className="text-sm text-oxblood">{error}</p>}
                <button type="submit" disabled={busy || message.trim().length < 2} className="btn-primary w-full py-3">
                  {busy ? <><Spinner /> Sending</> : 'Send feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
