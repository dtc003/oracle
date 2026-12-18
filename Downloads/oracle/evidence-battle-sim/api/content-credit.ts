import { adminDb, requireToken } from './_lib/firebaseAdmin.js';

/**
 * Content-check credits. Every account gets FREE_CHECKS free checks; Pro is unlimited.
 * POST { action: 'status' | 'consume' | 'complete' | 'refund' } with a Firebase ID token.
 * Usage lives in usage/{uid}, which clients cannot read or write (see firestore.rules).
 */
const FREE_CHECKS = 1;
const REFUND_WINDOW_MS = 15 * 60 * 1000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { uid } = await requireToken(req);
    const db = adminDb();
    const action = (req.body?.action || 'status').toString();
    const userSnap = await db.collection('users').doc(uid).get();
    const tier = userSnap.exists ? (userSnap.data()?.subscription?.tier ?? 'FREE') : 'FREE';
    const pro = tier === 'PRO' || tier === 'PREMIUM';
    if (pro) return res.status(200).json({ pro: true, used: 0, limit: null, remaining: null, ok: true });

    const ref = db.collection('usage').doc(uid);

    if (action === 'status') {
      const used = (await ref.get()).data()?.contentChecksUsed ?? 0;
      return res.status(200).json({ pro: false, used, limit: FREE_CHECKS, remaining: Math.max(0, FREE_CHECKS - used) });
    }

    if (action === 'consume') {
      const result = await db.runTransaction(async tx => {
        const d = (await tx.get(ref)).data() ?? {};
        const used = d.contentChecksUsed ?? 0;
        if (used >= FREE_CHECKS) return { ok: false, used };
        tx.set(ref, { contentChecksUsed: used + 1, contentCheckPending: true, contentCheckAt: Date.now() }, { merge: true });
        return { ok: true, used: used + 1 };
      });
      if (!result.ok) return res.status(402).json({ error: 'You\'ve used your free content check. Pro includes unlimited checks.', pro: false, used: result.used, limit: FREE_CHECKS, remaining: 0 });
      return res.status(200).json({ ok: true, pro: false, used: result.used, limit: FREE_CHECKS, remaining: Math.max(0, FREE_CHECKS - result.used) });
    }

    if (action === 'complete') {
      await ref.set({ contentCheckPending: false }, { merge: true });
      return res.status(200).json({ ok: true });
    }

    if (action === 'refund') {
      // Only a check that was just reserved and never completed can be refunded (the AI call failed).
      const refunded = await db.runTransaction(async tx => {
        const d = (await tx.get(ref)).data() ?? {};
        if (!d.contentCheckPending || Date.now() - (d.contentCheckAt ?? 0) > REFUND_WINDOW_MS) return false;
        tx.set(ref, { contentChecksUsed: Math.max(0, (d.contentChecksUsed ?? 1) - 1), contentCheckPending: false }, { merge: true });
        return true;
      });
      return res.status(200).json({ ok: refunded });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('content-credit error:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Could not check your credits.' });
  }
}
