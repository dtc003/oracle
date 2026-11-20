import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  } catch (error: unknown) {
    console.error('Firebase admin initialization error:', error instanceof Error ? error.message : error);
  }
}

export const adminDb = () => admin.firestore();
export const serverTimestamp = () => admin.firestore.FieldValue.serverTimestamp();

/** Verify the caller's Firebase ID token (Authorization: Bearer <token>) and return their uid. */
export async function requireUid(req: { headers: Record<string, string | string[] | undefined> }): Promise<string> {
  const h = req.headers['authorization'];
  const header = Array.isArray(h) ? h[0] : h;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw Object.assign(new Error('Not signed in'), { status: 401 });
  const decoded = await admin.auth().verifyIdToken(token);
  return decoded.uid;
}
