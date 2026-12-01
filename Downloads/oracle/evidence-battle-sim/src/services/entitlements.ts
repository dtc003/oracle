import { auth } from './firebase';

export interface ClaimResult { tier?: 'PRO'; source?: 'domain' | 'code'; already?: boolean; error?: string; needsVerification?: boolean }

/**
 * Ask the server to grant Pro via an allowlisted email domain (no code) or a
 * team/school access code. The server is authoritative; the client only asks.
 */
export async function claimAccess(code?: string): Promise<ClaimResult> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) return { error: 'Please sign in first.' };
  try {
    const res = await fetch('/api/claim-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ code: code || '' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || 'Could not grant access.', needsVerification: data.needsVerification };
    return data as ClaimResult;
  } catch {
    return { error: 'Network error. Please try again.' };
  }
}

/** Domains that auto-unlock Pro (client hint only; the server enforces the real list). */
const AUTO_DOMAINS = (import.meta.env.VITE_PRO_EMAIL_DOMAINS || 'byu.edu')
  .split(',').map((d: string) => d.trim().toLowerCase()).filter(Boolean);

export function emailQualifiesForAutoPro(email?: string | null): boolean {
  const domain = (email || '').split('@')[1]?.toLowerCase();
  return !!domain && AUTO_DOMAINS.includes(domain);
}
