import { adminDb, serverTimestamp } from './_lib/firebaseAdmin.js';
import { getAuth } from 'firebase-admin/auth';

/**
 * Collect user feedback (all tiers, logged in or not). Stores it in Firestore
 * `feedback` and, if FEEDBACK_WEBHOOK_URL is set (Slack/Discord-compatible),
 * posts a notification there so the owner is pinged in real time.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { message, email, rating, page } = req.body || {};
    const text = (message || '').toString().trim();
    if (text.length < 2) return res.status(400).json({ error: 'Please enter a message.' });
    if (text.length > 4000) return res.status(400).json({ error: 'That message is too long.' });

    // Optional auth: capture who sent it if they're signed in.
    let uid: string | null = null;
    let userEmail: string | null = (email || '').toString().trim() || null;
    const header = (req.headers['authorization'] || '') as string;
    if (header.startsWith('Bearer ')) {
      try {
        const decoded = await getAuth().verifyIdToken(header.slice(7));
        uid = decoded.uid;
        userEmail = userEmail || decoded.email || null;
      } catch { /* ignore invalid token; treat as anonymous */ }
    }

    const entry = {
      message: text,
      email: userEmail,
      rating: typeof rating === 'number' ? Math.max(1, Math.min(5, Math.round(rating))) : null,
      page: (page || '').toString().slice(0, 120) || null,
      uid,
      userAgent: (req.headers['user-agent'] || '').toString().slice(0, 300),
      createdAt: serverTimestamp(),
      status: 'new',
    };
    const ref = await adminDb().collection('feedback').add(entry);

    // Fire-and-forget notification.
    const hook = process.env.FEEDBACK_WEBHOOK_URL;
    if (hook) {
      const stars = entry.rating ? ` ${'★'.repeat(entry.rating)}${'☆'.repeat(5 - entry.rating)}` : '';
      const who = entry.email || (uid ? `user ${uid.slice(0, 6)}` : 'anonymous');
      const notify = `New Objection Oracle feedback${stars}\nFrom: ${who}${entry.page ? ` · ${entry.page}` : ''}\n\n${text}`.slice(0, 1900);
      // content = Discord, text = Slack; sending both makes one payload work for either.
      void fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: notify, text: notify }),
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, id: ref.id });
  } catch (error: unknown) {
    console.error('feedback error:', error);
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Could not send feedback.' });
  }
}
