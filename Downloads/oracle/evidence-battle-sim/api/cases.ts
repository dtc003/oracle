import { adminDb, requireToken, serverTimestamp } from './_lib/firebaseAdmin.js';

/**
 * A user's saved case files (uploaded packets) under users/{uid}/savedCases.
 * POST { action: 'list' | 'get' | 'save' | 'delete', ... } with a Firebase ID token.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { uid } = await requireToken(req);
    const col = adminDb().collection('users').doc(uid).collection('savedCases');
    const { action } = req.body || {};

    if (action === 'list') {
      const snap = await col.orderBy('createdAt', 'desc').limit(100).get();
      const cases = snap.docs.map(d => {
        const v = d.data();
        return { id: d.id, name: v.name || 'Untitled', caseType: v.caseType || null, charCount: v.charCount || (v.text ? v.text.length : 0), createdAt: v.createdAt?.toMillis?.() || null };
      });
      return res.status(200).json({ cases });
    }

    if (action === 'get') {
      const id = (req.body?.id || '').toString();
      if (!id) return res.status(400).json({ error: 'Missing id' });
      const doc = await col.doc(id).get();
      if (!doc.exists) return res.status(404).json({ error: 'Not found' });
      const v = doc.data()!;
      return res.status(200).json({ id, name: v.name, caseType: v.caseType || null, text: v.text || '' });
    }

    if (action === 'save') {
      const name = (req.body?.name || 'Untitled case').toString().slice(0, 140).trim() || 'Untitled case';
      const text = (req.body?.text || '').toString();
      const caseType = req.body?.caseType === 'CRIMINAL' ? 'CRIMINAL' : req.body?.caseType === 'CIVIL' ? 'CIVIL' : null;
      if (text.trim().length < 200) return res.status(400).json({ error: 'Case text is too short to save.' });
      // Firestore documents max out at 1 MiB; leave room for the other fields.
      if (Buffer.byteLength(text, 'utf8') > 1_000_000) return res.status(400).json({ error: 'That case is too large to save (over about 300 pages). You can still use it without saving.' });
      // Cap how many a user can keep.
      const count = (await col.count().get()).data().count;
      if (count >= 50) return res.status(400).json({ error: 'You have reached 50 saved cases. Delete some first.' });
      const ref = await col.add({ name, text, caseType, charCount: text.length, createdAt: serverTimestamp() });
      return res.status(200).json({ id: ref.id, name, caseType, charCount: text.length });
    }

    if (action === 'delete') {
      const id = (req.body?.id || '').toString();
      if (!id) return res.status(400).json({ error: 'Missing id' });
      await col.doc(id).delete();
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('cases error:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Could not access saved cases.' });
  }
}
