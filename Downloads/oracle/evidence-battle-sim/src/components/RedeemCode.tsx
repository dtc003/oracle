import { useState } from 'react';
import { claimAccess } from '../services/entitlements';
import { Spinner } from './ui';

/** Redeem a team/school access code to unlock Pro. Calls onGranted to refresh the user. */
export function RedeemCode({ onGranted }: { onGranted: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true); setMsg(null);
    const r = await claimAccess(code.trim());
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: 'Access granted. Pro is now unlocked.' });
    onGranted();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-2">
        <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="TEAM CODE"
          className="input font-mono tracking-wide" />
        <button type="submit" disabled={busy || !code.trim()} className="btn-primary shrink-0 px-5">
          {busy ? <Spinner /> : 'Redeem'}
        </button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? 'text-verdict-sustained' : 'text-oxblood'}`}>{msg.text}</p>}
    </form>
  );
}
