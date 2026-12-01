import { auth } from './firebase';

export async function sendFeedback(input: { message: string; email?: string; rating?: number; page?: string }): Promise<{ ok?: boolean; error?: string }> {
  try {
    const token = await auth.currentUser?.getIdToken().catch(() => undefined);
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || 'Could not send feedback.' };
    return { ok: true };
  } catch {
    return { error: 'Network error. Please try again.' };
  }
}
