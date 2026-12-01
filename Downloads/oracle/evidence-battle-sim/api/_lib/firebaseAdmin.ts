// Modular subpath imports — Vercel's dependency tracer bundles these reliably,
// where `import * as admin from 'firebase-admin'` fails to load at runtime.
import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getFirestore, FieldValue, type Firestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

let app: App | null = null;

function getApp(): App {
  if (app) return app;
  app = getApps()[0] ?? initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
  return app;
}

export const adminDb = (): Firestore => getFirestore(getApp());
export const serverTimestamp = () => FieldValue.serverTimestamp();

/** Verify the caller's Firebase ID token (Authorization: Bearer <token>) and return their uid. */
export async function requireUid(req: { headers: Record<string, string | string[] | undefined> }): Promise<string> {
  const h = req.headers['authorization'];
  const header = Array.isArray(h) ? h[0] : h;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw Object.assign(new Error('Not signed in'), { status: 401 });
  const decoded = await getAuth(getApp()).verifyIdToken(token);
  return decoded.uid;
}
