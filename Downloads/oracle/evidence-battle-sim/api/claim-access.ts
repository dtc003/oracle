import { adminDb, requireToken, serverTimestamp } from './_lib/firebaseAdmin.js';

/**
 * Grant Pro without payment, for teams. Two ways:
 *  1. Allowlisted email domain (e.g. byu.edu) with a verified email.
 *  2. A team/school access code stored in the Firestore `accessCodes` collection.
 *
 * Env: PRO_EMAIL_DOMAINS = comma-separated domains (default "byu.edu").
 * Access code docs: accessCodes/{CODE} { active?: boolean, label?: string, maxUses?: number, uses?: number }.
 * Codes are matched case-insensitively (doc id stored UPPERCASE).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { uid, email, emailVerified } = await requireToken(req);
    const code: string = (req.body?.code || '').toString().trim().toUpperCase();
    const db = adminDb();
    const userRef = db.collection('users').doc(uid);

    // Idempotent: already Pro via a comp path.
    const existing = (await userRef.get()).data()?.subscription;
    if (existing?.tier === 'PRO' && (existing.source === 'domain' || existing.source === 'code')) {
      return res.status(200).json({ tier: 'PRO', source: existing.source, already: true });
    }

    const grant = async (source: 'domain' | 'code', extra: Record<string, unknown> = {}) => {
      await userRef.set({
        subscription: { tier: 'PRO', status: 'ACTIVE', source, updatedAt: serverTimestamp(), ...extra },
      }, { merge: true });
    };

    // 1) Email domain allowlist.
    const domains = (process.env.PRO_EMAIL_DOMAINS || 'byu.edu')
      .split(',').map(d => d.trim().toLowerCase()).filter(Boolean);
    const domain = (email || '').split('@')[1]?.toLowerCase();
    if (domain && domains.includes(domain)) {
      if (!emailVerified) {
        return res.status(403).json({ error: `Please verify your ${domain} email, then try again.`, needsVerification: true });
      }
      await grant('domain');
      return res.status(200).json({ tier: 'PRO', source: 'domain' });
    }

    // 2) Access code.
    if (!code) {
      return res.status(403).json({ error: 'No access code entered, and your email is not on an approved list.' });
    }
    const codeRef = db.collection('accessCodes').doc(code);
    try {
      const result = await db.runTransaction(async tx => {
        const snap = await tx.get(codeRef);
        if (!snap.exists) throw Object.assign(new Error('That access code was not found.'), { status: 404 });
        const d = snap.data() || {};
        if (d.active === false) throw Object.assign(new Error('That access code has been turned off.'), { status: 403 });
        if (typeof d.maxUses === 'number' && (d.uses || 0) >= d.maxUses) {
          throw Object.assign(new Error('That access code has reached its limit.'), { status: 403 });
        }
        tx.update(codeRef, { uses: (d.uses || 0) + 1, lastUsedAt: serverTimestamp() });
        tx.set(userRef, {
          subscription: { tier: 'PRO', status: 'ACTIVE', source: 'code', accessCode: code, updatedAt: serverTimestamp() },
        }, { merge: true });
        return { label: d.label || null };
      });
      return res.status(200).json({ tier: 'PRO', source: 'code', label: result.label });
    } catch (e: unknown) {
      const status = (e as { status?: number }).status || 500;
      return res.status(status).json({ error: e instanceof Error ? e.message : 'Could not redeem that code.' });
    }
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('claim-access error:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Could not grant access.' });
  }
}
