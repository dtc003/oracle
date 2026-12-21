// Modular subpath imports — Vercel's dependency tracer bundles these reliably,
// where `import * as admin from 'firebase-admin'` fails to load at runtime.
import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getFirestore, FieldValue, type Firestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

let app: App | null = null;

/** Accept the service-account key however it was pasted: with literal \n, real newlines, \r\n, or wrapping quotes. */
function privateKey(): string | undefined {
  let k = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (!k) return k;
  // A whole service-account JSON file pasted into the variable.
  if (k.startsWith('{')) { try { const j = JSON.parse(k) as { private_key?: string }; if (j.private_key) return j.private_key; } catch { /* fall through */ } }
  if (k.startsWith('"') && k.endsWith('"')) {
    try { k = JSON.parse(k) as string; } catch { k = k.slice(1, -1); }
  } else if (k.startsWith("'") && k.endsWith("'")) {
    k = k.slice(1, -1);
  }
  return k.replace(/\\r/g, '').replace(/\\n/g, '\n').replace(/\r\n?/g, '\n');
}

function getApp(): App {
  if (app) return app;
  app = getApps()[0] ?? initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: privateKey(),
    }),
  });
  return app;
}

export const adminDb = (): Firestore => getFirestore(getApp());
export const serverTimestamp = () => FieldValue.serverTimestamp();

/** Verify the caller's Firebase ID token (Authorization: Bearer <token>) and return their uid. */
export interface AuthToken { uid: string; email: string | null; emailVerified: boolean }

/** Verify the caller's Firebase ID token and return uid, email, and whether the email is verified. */
export async function requireToken(req: { headers: Record<string, string | string[] | undefined> }): Promise<AuthToken> {
  const h = req.headers['authorization'];
  const header = Array.isArray(h) ? h[0] : h;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw Object.assign(new Error('Not signed in'), { status: 401 });
  const decoded = await getAuth(getApp()).verifyIdToken(token);
  return { uid: decoded.uid, email: decoded.email ?? null, emailVerified: decoded.email_verified === true };
}

export async function requireUid(req: { headers: Record<string, string | string[] | undefined> }): Promise<string> {
  return (await requireToken(req)).uid;
}
