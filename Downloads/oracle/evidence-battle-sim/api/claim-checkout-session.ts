import Stripe from 'stripe';
import { adminDb, requireUid, serverTimestamp } from './_lib/firebaseAdmin.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2025-09-30.clover' });

/**
 * After an anonymous checkout, the new account claims the paid Stripe session.
 * Runs server-side so clients can never set their own subscription tier.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const uid = await requireUid(req);
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'Missing sessionId' });

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid' && session.status !== 'complete') {
      return res.status(402).json({ error: 'Checkout is not paid' });
    }
    const tier = session.metadata?.tier === 'PREMIUM' ? 'PREMIUM' : 'PRO';
    const db = adminDb();

    // One account per checkout session.
    const claimRef = db.collection('checkoutClaims').doc(session.id);
    await db.runTransaction(async tx => {
      const claim = await tx.get(claimRef);
      if (claim.exists && claim.data()?.uid !== uid) throw Object.assign(new Error('This checkout was already claimed'), { status: 409 });
      tx.set(claimRef, { uid, claimedAt: serverTimestamp() });
      tx.set(db.collection('users').doc(uid), {
        subscription: {
          tier,
          status: 'ACTIVE',
          stripeCustomerId: session.customer || null,
          stripeSubscriptionId: session.subscription || null,
          updatedAt: serverTimestamp(),
        },
      }, { merge: true });
    });

    return res.status(200).json({ tier });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('claim-checkout-session error:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Failed to claim checkout' });
  }
}
